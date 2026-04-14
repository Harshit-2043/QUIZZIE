import express from 'express';
import {
  getLeaderboardController,
  getUserRankController
} from '../controllers/leaderboardController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getLeaderboardController);
router.get('/rank/my-rank', authMiddleware, getUserRankController);

export default router;
