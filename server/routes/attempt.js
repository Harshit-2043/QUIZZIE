import express from 'express';
import {
  startAttemptController,
  submitAttemptController,
  getAttemptController,
  getAttemptHistoryController
} from '../controllers/attemptController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.post('/start', authMiddleware, startAttemptController);
router.put('/:attemptId/submit', authMiddleware, submitAttemptController);
router.get('/:attemptId', authMiddleware, getAttemptController);
router.get('/', authMiddleware, getAttemptHistoryController);

export default router;
