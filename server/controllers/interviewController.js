import { matchedData } from 'express-validator';
import Application from '../models/Application.js';
import Interview from '../models/Interview.js';
import { activeApplications, withApplicationWrite } from '../utils/applicationWrites.js';
import { found, HttpError, send } from '../utils/http.js';

async function requireApplication(userId, id) {
  return found(await Application.exists({ _id: id, ...activeApplications(userId) }), 'Application not found');
}

function populateApplication(query, userId) {
  return query.populate({ path: 'applicationId', match: activeApplications(userId), select: 'company role' });
}

export async function listInterviews(req, res) {
  const userId = req.user.id;
  const { when, applicationId, from, to } = matchedData(req);
  const filter = { userId };
  if (applicationId) {
    await requireApplication(userId, applicationId);
    filter.applicationId = applicationId;
  }
  const dateRules = [];
  const now = new Date();
  if (when === 'upcoming') dateRules.push({ scheduledAt: { $gte: now } }, { completedAt: null });
  if (when === 'past') dateRules.push({ $or: [{ scheduledAt: { $lt: now } }, { completedAt: { $ne: null } }] });
  if (from) dateRules.push({ scheduledAt: { $gte: new Date(from) } });
  if (to) dateRules.push({ scheduledAt: { $lte: new Date(to) } });
  if (dateRules.length) filter.$and = dateRules;
  const items = await populateApplication(
    Interview.find(filter).sort({ scheduledAt: when === 'past' ? -1 : 1, _id: 1 }), userId
  ).lean();
  send(res, items.filter(item => item.applicationId));
}

export async function getInterview(req, res) {
  const item = await populateApplication(
    Interview.findOne({ _id: req.params.id, userId: req.user.id }), req.user.id
  ).lean();
  send(res, found(item?.applicationId && item, 'Interview not found'));
}

export async function createInterview(req, res) {
  const userId = req.user.id;
  const values = matchedData(req, { locations: ['body'] });
  const item = await withApplicationWrite(values.applicationId, async () => {
    await requireApplication(userId, values.applicationId);
    return Interview.create({ ...values, userId });
  });
  send(res, item, 'Interview scheduled', 201);
}

async function changeInterview(req, operation) {
  const filter = { _id: req.params.id, userId: req.user.id };
  const existing = found(await Interview.findOne(filter).select('applicationId'), 'Interview not found');
  return withApplicationWrite(existing.applicationId, async () => {
    await requireApplication(req.user.id, existing.applicationId);
    return operation(found(await Interview.findOne(filter), 'Interview not found'));
  });
}

export async function updateInterview(req, res) {
  const item = await changeInterview(req, async record => {
    const { applicationId, ...values } = matchedData(req, { locations: ['body'] });
    if (applicationId.toLowerCase() !== String(record.applicationId)) {
      throw new HttpError(400, 'An interview stays with its original application');
    }
    if (record.completedAt && Date.parse(values.scheduledAt) !== record.scheduledAt.getTime()) {
      throw new HttpError(400, 'A completed interview cannot be rescheduled');
    }
    record.set(values);
    return record.save();
  });
  send(res, item, 'Interview updated');
}

export async function completeInterview(req, res) {
  const item = await changeInterview(req, async record => {
    if (record.completedAt) return record;
    if (record.scheduledAt > new Date()) throw new HttpError(400, 'Complete the interview after its scheduled time');
    record.completedAt = new Date();
    return record.save();
  });
  send(res, item, 'Interview marked complete');
}

export async function deleteInterview(req, res) {
  await changeInterview(req, record => Interview.deleteOne({ _id: record.id, userId: req.user.id }));
  send(res, null, 'Interview deleted');
}
