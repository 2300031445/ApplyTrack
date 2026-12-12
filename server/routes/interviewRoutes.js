import { Router } from 'express';
import { createInterview, listInterviews, getInterview, updateInterview, completeInterview, deleteInterview } from '../controllers/interviewController.js';
import { resourceId } from '../validators/applicationValidator.js';
import { interviewBody, interviewQuery } from '../validators/interviewValidator.js';

const router = Router();
router.route('/').get(interviewQuery, listInterviews).post(interviewBody, createInterview);
router.patch('/:id/complete', resourceId, completeInterview);
router.route('/:id').get(resourceId, getInterview).put(resourceId, interviewBody, updateInterview)
  .delete(resourceId, deleteInterview);
export default router;
