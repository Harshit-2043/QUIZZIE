import express from 'express';
import {
  createQuizController,
  getQuizzesController,
  getMyQuizzesController,
  getQuizByIdController,
  updateQuizController,
  deleteQuizController,
  publishQuizController
} from '../controllers/quizController.js';
import { authMiddleware } from '../middleware/auth.js';
import { isTeacher } from '../middleware/roleCheck.js';

const router = express.Router();

// Public routes
router.get('/', getQuizzesController);
router.get('/:id', getQuizByIdController);

// Protected routes (logged in users)
router.get('/my/quizzes', authMiddleware, getMyQuizzesController);

// Teacher/Admin only
router.post('/', authMiddleware, isTeacher, createQuizController);
router.put('/:id', authMiddleware, isTeacher, updateQuizController);
router.delete('/:id', authMiddleware, isTeacher, deleteQuizController);
router.post('/:id/publish', authMiddleware, isTeacher, publishQuizController);

export default router;
