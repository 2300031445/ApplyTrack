import { Router } from 'express';
import { analytics, dashboardStats } from '../controllers/dashboardController.js';

const router = Router();
router.get('/stats', dashboardStats);
router.get('/analytics', analytics);
export default router;
