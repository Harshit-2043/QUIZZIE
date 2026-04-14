import express from 'express';
import {
  generateAIQuizController,
  generateQuestionsPreviewController
} from '../controllers/aiController.js';
import { authMiddleware } from '../middleware/auth.js';
import { isTeacher } from '../middleware/roleCheck.js';

const router = express.Router();

router.post('/generate-preview', authMiddleware, isTeacher, generateQuestionsPreviewController);
router.post('/generate', authMiddleware, isTeacher, generateAIQuizController);

export default router;
