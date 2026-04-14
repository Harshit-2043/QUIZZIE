import express from 'express';
import {
  getResultController,
  getUserResultsController,
  getUserAnalyticsController,
  getDetailedResultController
} from '../controllers/resultController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.get('/analytics', authMiddleware, getUserAnalyticsController);
router.get('/:resultId/detailed', authMiddleware, getDetailedResultController);
router.get('/:resultId', authMiddleware, getResultController);
router.get('/', authMiddleware, getUserResultsController);

export default router;
