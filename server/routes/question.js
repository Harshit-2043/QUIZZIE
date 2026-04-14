import express from 'express';
import {
  addQuestionController,
  updateQuestionController,
  deleteQuestionController,
  getQuestionsByQuizController
} from '../controllers/questionController.js';
import { authMiddleware } from '../middleware/auth.js';
import { isTeacher } from '../middleware/roleCheck.js';

const router = express.Router();

// Get questions for a quiz (public)
router.get('/quiz/:quizId', getQuestionsByQuizController);

// Protected routes (teacher/admin only)
router.post('/', authMiddleware, isTeacher, addQuestionController);
router.put('/:id', authMiddleware, isTeacher, updateQuestionController);
router.delete('/:id', authMiddleware, isTeacher, deleteQuestionController);

export default router;
