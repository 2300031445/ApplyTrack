import Application from '../models/Application.js';
import Interview from '../models/Interview.js';
import { employmentTypes, sources, statuses } from '../models/constants.js';
import { activeApplications } from '../utils/applicationWrites.js';
import { send } from '../utils/http.js';

function distribution(items, key, labels, includeUnspecified = false) {
  const counts = new Map(labels.map(label => [label, 0]));
  if (includeUnspecified) counts.set('Unspecified', 0);
  for (const item of items) {
    const label = item[key] || 'Unspecified';
    counts.set(label, (counts.get(label) || 0) + 1);
  }
  return Array.from(counts, ([label, count]) => ({ label, count }));
}

function monthlyActivity(items, months) {
  const counts = new Map();
  if (months) {
    const now = new Date();
    for (let offset = months - 1; offset >= 0; offset--) {
      const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1));
      counts.set(month.toISOString().slice(0, 7), 0);
    }
  }
  for (const item of items) {
    const key = item.applicationDate.toISOString().slice(0, 7);
    if (!months || counts.has(key)) counts.set(key, (counts.get(key) || 0) + 1);
  }
  return Array.from(counts, ([month, count]) => ({ month, count })).sort((a, b) => a.month.localeCompare(b.month));
}

export async function dashboardStats(req, res) {
  const userId = req.user.id;
  const filter = activeApplications(userId);
  const [items, recentApplications] = await Promise.all([
    Application.find(filter).select('status applicationDate').lean(),
    Application.find(filter).select('company role status applicationDate employmentType source')
      .sort({ createdAt: -1, _id: -1 }).limit(5).lean()
  ]);
  const upcoming = await Interview.find({
    userId, scheduledAt: { $gte: new Date() }, completedAt: null
  }).select('applicationId round interviewType scheduledAt meetingLink notes').sort({ scheduledAt: 1 })
    .populate({ path: 'applicationId', match: filter, select: 'company role' }).lean();
  const upcomingInterviews = upcoming.filter(item => item.applicationId);
  const counts = Object.fromEntries(distribution(items, 'status', statuses).map(row => [row.label, row.count]));
  send(res, {
    metrics: {
      total: items.length, inProgress: counts.Applied + counts.Assessment + counts.Interview,
      upcoming: upcomingInterviews.length, offers: counts.Offer,
      rejected: counts.Rejected, assessment: counts.Assessment
    },
    status: distribution(items, 'status', statuses),
    activity: monthlyActivity(items, 6),
    recentApplications,
    upcomingInterviews: upcomingInterviews.slice(0, 5)
  });
}

export async function analytics(req, res) {
  const userId = req.user.id;
  const [items, interviews] = await Promise.all([
    Application.find(activeApplications(userId)).select('status applicationDate employmentType source firstOfferAt').lean(),
    Interview.find({ userId }).select('applicationId completedAt scheduledAt').lean()
  ]);
  const byId = new Map(items.map(item => [String(item._id), item]));
  const completed = new Set();
  const converted = new Set();
  let interviewCount = 0;
  let completedInterviewCount = 0;
  for (const interview of interviews) {
    const id = String(interview.applicationId);
    const application = byId.get(id);
    if (!application) continue;
    interviewCount++;
    if (!interview.completedAt) continue;
    completedInterviewCount++;
    completed.add(id);
    if (application.firstOfferAt > interview.completedAt) converted.add(id);
  }
  send(res, {
    status: distribution(items, 'status', statuses),
    employmentTypes: distribution(items, 'employmentType', employmentTypes, true),
    sources: distribution(items, 'source', sources, true),
    activity: monthlyActivity(items),
    overall: { applications: items.length, interviews: interviewCount, completedInterviews: completedInterviewCount },
    conversion: {
      numerator: converted.size, denominator: completed.size,
      percentage: completed.size ? converted.size / completed.size * 100 : null
    }
  });
}
