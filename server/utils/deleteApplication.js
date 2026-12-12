import Application from '../models/Application.js';
import Interview from '../models/Interview.js';
import { withApplicationWrite } from './applicationWrites.js';
import { found } from './http.js';

export function deleteApplicationAndInterviews(userId, id) {
  return withApplicationWrite(id, async () => {
    const filter = { _id: id, userId };
    found(await Application.findOneAndUpdate(filter, { deleting: true }), 'Application not found');
    await Interview.deleteMany({ applicationId: id, userId });
    await Application.deleteOne(filter);
  });
}

export async function resumeApplicationDeletions() {
  const interrupted = Application.find({ deleting: true }).select('userId').lean().cursor();
  for await (const item of interrupted) {
    await deleteApplicationAndInterviews(item.userId, item._id);
  }
}
