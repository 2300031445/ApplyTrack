import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../app.js';
import User from '../models/User.js';
import Session from '../models/Session.js';
import Application from '../models/Application.js';
import Interview from '../models/Interview.js';
import { resumeApplicationDeletions } from '../utils/deleteApplication.js';

const origin = 'http://localhost:5173';
const app = createApp({ secret: randomUUID() + randomUUID(), clientOrigin: origin, authLimit: 200 });
const dbName = `applytrack_test_${randomUUID().replaceAll('-', '')}`;
const mutation = (agent, method, path, body) => {
  const call = agent[method](`/api${path}`).set('Origin', origin).set('X-ApplyTrack-Request', '1');
  return body ? call.send(body) : call;
};
const get = (agent, path) => agent.get(`/api${path}`);
const account = (email = 'student@example.test') => ({
  name: 'Student Example', email, password: 'practice-password', passwordConfirmation: 'practice-password'
});
const application = (overrides = {}) => ({
  company: 'Juniper Labs', role: 'Developer', applicationDate: '2026-02-12', status: 'Applied',
  ...overrides
});
const interview = (applicationId, overrides = {}) => ({
  applicationId, round: 'First round', interviewType: 'Technical',
  scheduledAt: new Date(Date.now() + 86400000).toISOString(), ...overrides
});

async function register(agent, email) {
  const response = await mutation(agent, 'post', '/auth/register', account(email)).expect(201);
  return response.body.data;
}

async function createApplication(agent, overrides) {
  const response = await mutation(agent, 'post', '/applications', application(overrides)).expect(201);
  return response.body.data;
}

async function createInterview(agent, applicationId, overrides) {
  const response = await mutation(agent, 'post', '/interviews', interview(applicationId, overrides)).expect(201);
  return response.body.data;
}

before(async () => {
  await mongoose.connect(process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017', {
    dbName, serverSelectionTimeoutMS: 5000
  });
  await Promise.all([User.init(), Session.init(), Application.init(), Interview.init()]);
});

after(async () => {
  try {
    if (mongoose.connection.readyState === 1 && mongoose.connection.name === dbName) {
      await mongoose.connection.dropDatabase();
    }
  } finally {
    await mongoose.disconnect();
  }
});

test('registers, normalizes email, hashes passwords, and rejects duplicate emails', async () => {
  const agent = request.agent(app);
  const user = await register(agent, '  STUDENT@example.test  ');
  assert.equal(user.email, 'student@example.test');
  assert.equal(user.password, undefined);
  assert.match((await User.findById(user.id).select('+password')).password, /^\$2[ab]\$/);
  await mutation(request(app), 'post', '/auth/register', account()).expect(409);
  await get(agent, '/auth/me').expect(200).expect(res => assert.equal(res.body.data.id, user.id));
});

test('checks credentials and revokes only the active session on logout', async () => {
  const email = 'sessions@example.test';
  await register(request.agent(app), email);
  await mutation(request(app), 'post', '/auth/login', { email, password: 'incorrect' }).expect(401);
  const agent = request.agent(app);
  const response = await mutation(agent, 'post', '/auth/login', { email, password: account().password }).expect(200);
  const cookie = response.headers['set-cookie'][0];
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /SameSite=Lax/i);
  assert.match(cookie, /Max-Age=604800/i);
  const secondAgent = request.agent(app);
  await mutation(secondAgent, 'post', '/auth/login', { email, password: account().password }).expect(200);
  await get(agent, '/auth/me').expect(200);
  await mutation(agent, 'post', '/auth/logout').expect(200);
  await get(agent, '/applications').expect(401);
  await get(request(app), '/auth/me').set('Cookie', cookie.split(';')[0]).expect(401);
  await get(secondAgent, '/auth/me').expect(200);
});

test('enforces expiry, protected routes, CSRF checks and auth rate limiting', async () => {
  await get(request(app), '/dashboard/stats').expect(401);
  await get(request(app), '/interviews').expect(401);
  const agent = request.agent(app);
  const user = await register(agent, 'expiry@example.test');
  await agent.post('/api/applications').send(application()).expect(403);
  await agent.post('/api/applications').set('Origin', 'https://unrelated.example')
    .set('X-ApplyTrack-Request', '1').send(application()).expect(403);
  await Session.updateMany({ userId: user.id }, { expiresAt: new Date(0) });
  await get(agent, '/auth/me').expect(401);
  const limited = createApp({ secret: randomUUID() + randomUUID(), clientOrigin: origin, authLimit: 1, production: true });
  const secure = await mutation(request(limited), 'post', '/auth/register', account('secure@example.test')).expect(201);
  assert.match(secure.headers['set-cookie'][0], /; Secure/i);
  await mutation(request(limited), 'post', '/auth/login', { email: 'secure@example.test', password: account().password }).expect(429);
});

test('creates, reads, updates and deletes applications with ownership and validation', async () => {
  const owner = request.agent(app);
  const other = request.agent(app);
  await register(owner, 'app-owner@example.test');
  await register(other, 'app-other@example.test');
  const record = await createApplication(owner, { jobUrl: 'https://example.test/job' });
  const path = `/applications/${record._id}`;
  await get(owner, path).expect(200).expect(res => assert.equal(res.body.data.company, record.company));
  await get(other, path).expect(404);
  await mutation(other, 'put', path, application()).expect(404);
  await mutation(other, 'delete', path).expect(404);
  await mutation(owner, 'post', '/applications', application({ userId: record.userId })).expect(400);
  await mutation(owner, 'post', '/applications', application({ company: '', applicationDate: '2026-02-30' })).expect(400);
  await mutation(owner, 'post', '/applications', application({ jobUrl: 'javascript:alert(1)' })).expect(400);
  await get(owner, '/applications/invalid').expect(400);
  await mutation(owner, 'put', path, application({ company: 'Updated', employmentType: 'Internship' })).expect(200);
  await mutation(owner, 'patch', `${path}/status`, { status: 'Offer' }).expect(200);
  await get(owner, path).expect(200).expect(res => {
    assert.equal(res.body.data.company, 'Updated');
    assert.equal(res.body.data.status, 'Offer');
    assert.ok(res.body.data.firstOfferAt);
  });
  await mutation(owner, 'delete', path).expect(200);
  await get(owner, path).expect(404);
});

test('combines application filters, searches literally, sorts and paginates', async () => {
  const agent = request.agent(app);
  await register(agent, 'search@example.test');
  const category = { employmentType: 'Internship', status: 'Interview', source: 'Referral' };
  await createApplication(agent, { ...category, company: 'Zulu [Lab]', role: 'Engineer' });
  await createApplication(agent, { ...category, company: 'Alpha Lab', role: 'Developer' });
  await createApplication(agent, { ...category, company: 'Other Lab', source: 'LinkedIn' });
  await get(agent, '/applications').query({ ...category, search: 'lab', sortBy: 'company', order: 'asc', limit: 1 })
    .expect(200).expect(res => {
      assert.equal(res.body.data.total, 2);
      assert.equal(res.body.data.totalPages, 2);
      assert.equal(res.body.data.items[0].company, 'Alpha Lab');
    });
  await get(agent, '/applications').query({ ...category, sortBy: 'company', order: 'asc', limit: 1, page: 2 })
    .expect(200).expect(res => assert.equal(res.body.data.items[0].company, 'Zulu [Lab]'));
  await get(agent, '/applications').query({ search: '[' }).expect(200)
    .expect(res => assert.equal(res.body.data.total, 1));
  await get(agent, '/applications').query({ search: 'engineer' }).expect(200)
    .expect(res => assert.equal(res.body.data.total, 1));
  for (const query of [{ limit: 101 }, { sortBy: 'notes' }, { source: ['Referral', 'Other'] }, { arbitrary: true }]) {
    await get(agent, '/applications').query(query).expect(400);
  }
});

test('schedules, edits, completes, filters and deletes interviews with owner checks', async () => {
  const owner = request.agent(app);
  const other = request.agent(app);
  await register(owner, 'interview-owner@example.test');
  await register(other, 'interview-other@example.test');
  const record = await createApplication(owner);
  const id = record._id;
  const future = await createInterview(owner, id);
  const pastTime = new Date(Date.now() - 86400000).toISOString();
  const past = await createInterview(owner, id, { scheduledAt: pastTime, round: 'Past round' });
  await get(owner, '/interviews').query({ when: 'upcoming', applicationId: id }).expect(200)
    .expect(res => assert.deepEqual(res.body.data.map(item => item._id), [future._id]));
  await get(owner, '/interviews').query({ when: 'past', to: new Date().toISOString() }).expect(200)
    .expect(res => assert.deepEqual(res.body.data.map(item => item._id), [past._id]));
  await get(owner, '/interviews').query({ from: '2026-02-30T12:00:00Z' }).expect(400);
  await get(owner, `/interviews/${future._id}`).expect(200);
  await get(other, `/interviews/${future._id}`).expect(404);
  await get(other, '/interviews').query({ applicationId: id }).expect(404);
  await mutation(other, 'post', '/interviews', interview(id)).expect(404);
  await mutation(other, 'put', `/interviews/${future._id}`, interview(id)).expect(404);
  await mutation(other, 'delete', `/interviews/${future._id}`).expect(404);
  await mutation(owner, 'patch', `/interviews/${future._id}/complete`).expect(400);
  await mutation(owner, 'put', `/interviews/${past._id}`, interview(id, { scheduledAt: pastTime, notes: 'Prepare examples' })).expect(200);
  const completePath = `/interviews/${past._id}/complete`;
  const first = await mutation(owner, 'patch', completePath).expect(200);
  await mutation(owner, 'patch', completePath).expect(200)
    .expect(res => assert.equal(res.body.data.completedAt, first.body.data.completedAt));
  await mutation(owner, 'delete', `/interviews/${past._id}`).expect(200);
  await get(owner, `/interviews/${past._id}`).expect(404);
});

test('retries interrupted cascade deletion and serializes overlapping interview writes', async () => {
  const owner = request.agent(app);
  const user = await register(owner, 'cascade@example.test');
  const record = await createApplication(owner);
  await createInterview(owner, record._id);
  await Application.updateOne({ _id: record._id }, { deleting: true });
  await get(owner, `/applications/${record._id}`).expect(404);
  const [deleted, creation] = await Promise.all([
    mutation(owner, 'delete', `/applications/${record._id}`),
    mutation(owner, 'post', '/interviews', interview(record._id.toUpperCase()))
  ]);
  assert.equal(deleted.status, 200);
  assert.equal(creation.status, 404);

  const active = await createApplication(owner);
  const [activeDelete, overlappingCreate] = await Promise.all([
    mutation(owner, 'delete', `/applications/${active._id}`),
    mutation(owner, 'post', '/interviews', interview(active._id.toUpperCase()))
  ]);
  assert.equal(activeDelete.status, 200);
  assert.ok([201, 404].includes(overlappingCreate.status));
  assert.equal(await Interview.countDocuments({ userId: user.id }), 0);
});

test('computes owner-scoped dashboard metrics and recorded interview-to-offer conversion', async () => {
  const agent = request.agent(app);
  const other = request.agent(app);
  await register(agent, 'analytics@example.test');
  await register(other, 'analytics-other@example.test');
  await createApplication(other, { status: 'Offer' });
  await get(agent, '/dashboard/analytics').expect(200).expect(res => assert.equal(res.body.data.conversion.percentage, null));
  const first = await createApplication(agent, { employmentType: 'Internship', source: 'Referral' });
  const second = await createApplication(agent, { status: 'Rejected' });
  await createApplication(agent, { status: 'Assessment' });
  await createInterview(agent, first._id);
  const pastTime = new Date(Date.now() - 86400000).toISOString();
  for (const record of [first, first, second]) {
    const event = await createInterview(agent, record._id, { scheduledAt: pastTime });
    await mutation(agent, 'patch', `/interviews/${event._id}/complete`).expect(200);
  }
  await new Promise(resolve => setTimeout(resolve, 5));
  const statusPath = `/applications/${first._id}/status`;
  await mutation(agent, 'patch', statusPath, { status: 'Offer' }).expect(200);
  await get(agent, '/dashboard/stats').expect(200).expect(res => {
    assert.deepEqual(res.body.data.metrics, { total: 3, inProgress: 1, upcoming: 1, offers: 1, rejected: 1, assessment: 1 });
    assert.equal(res.body.data.upcomingInterviews.length, 1);
  });
  await mutation(agent, 'patch', statusPath, { status: 'Withdrawn' }).expect(200);
  await get(agent, '/dashboard/analytics').expect(200).expect(res => {
    assert.deepEqual(res.body.data.conversion, { numerator: 1, denominator: 2, percentage: 50 });
    assert.deepEqual(res.body.data.overall, { applications: 3, interviews: 4, completedInterviews: 3 });
    assert.equal(res.body.data.sources.find(row => row.label === 'Referral').count, 1);
  });
});

test('recovers interrupted application deletion during startup cleanup', async () => {
  const owner = request.agent(app);
  await register(owner, 'recovery@example.test');
  const interrupted = await createApplication(owner);
  const active = await createApplication(owner, { company: 'Still active' });
  await createInterview(owner, interrupted._id);
  await createInterview(owner, active._id);
  await Application.updateOne({ _id: interrupted._id }, { deleting: true });

  await resumeApplicationDeletions();

  assert.equal(await Application.exists({ _id: interrupted._id }), null);
  assert.equal(await Interview.countDocuments({ applicationId: interrupted._id }), 0);
  await get(owner, '/applications/' + active._id).expect(200);
  assert.equal(await Interview.countDocuments({ applicationId: active._id }), 1);
});
