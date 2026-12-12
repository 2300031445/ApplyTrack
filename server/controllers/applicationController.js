import { matchedData } from 'express-validator';
import Application from '../models/Application.js';
import { deleteApplicationAndInterviews } from '../utils/deleteApplication.js';
import { activeApplications, withApplicationWrite } from '../utils/applicationWrites.js';
import { found, send } from '../utils/http.js';

export async function createApplication(req, res) {
  const values = matchedData(req, { locations: ['body'] });
  const application = await Application.create({
    ...values, userId: req.user.id, firstOfferAt: values.status === 'Offer' ? new Date() : undefined
  });
  const result = application.toObject();
  delete result.deleting;
  send(res, result, 'Application added', 201);
}

export async function listApplications(req, res) {
  const { search, status, employmentType, source, sortBy = 'applicationDate',
    order = 'desc', page = 1, limit = 10 } = matchedData(req);
  const filter = activeApplications(req.user.id);
  if (status) filter.status = status;
  if (employmentType) filter.employmentType = employmentType;
  if (source) filter.source = source;
  if (search) {
    const literal = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ company: literal }, { role: literal }];
  }
  const direction = order === 'asc' ? 1 : -1;
  const [items, total] = await Promise.all([
    Application.find(filter).sort({ [sortBy]: direction, _id: direction })
      .collation({ locale: 'en', strength: 2 }).skip((page - 1) * limit).limit(limit).lean(),
    Application.countDocuments(filter)
  ]);
  send(res, { items, page, limit, total, totalPages: Math.ceil(total / limit) });
}

export async function getApplication(req, res) {
  const item = found(await Application.findOne({
    _id: req.params.id, ...activeApplications(req.user.id)
  }).lean(), 'Application not found');
  send(res, item);
}

export async function updateApplication(req, res) {
  const application = await withApplicationWrite(req.params.id, async () => {
    const record = found(await Application.findOne({
      _id: req.params.id, ...activeApplications(req.user.id)
    }), 'Application not found');
    const values = matchedData(req, { locations: ['body'] });
    record.set(values);
    if (values.status === 'Offer' && !record.firstOfferAt) record.firstOfferAt = new Date();
    return record.save();
  });
  send(res, application, 'Application updated');
}

export async function deleteApplication(req, res) {
  await deleteApplicationAndInterviews(req.user.id, req.params.id);
  send(res, null, 'Application deleted');
}
