import { Router } from 'express';
import { createApplication, listApplications, getApplication, updateApplication, deleteApplication } from '../controllers/applicationController.js';
import { applicationBody, applicationQuery, resourceId, statusBody } from '../validators/applicationValidator.js';

const router = Router();
router.route('/').get(applicationQuery, listApplications).post(applicationBody, createApplication);
router.patch('/:id/status', resourceId, statusBody, updateApplication);
router.route('/:id').get(resourceId, getApplication).put(resourceId, applicationBody, updateApplication)
  .delete(resourceId, deleteApplication);
export default router;
