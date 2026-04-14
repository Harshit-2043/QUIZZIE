import QuizResult from '../models/QuizResult.js';
import { calculateAnalytics, getWeakAreas } from '../services/scoreService.js';
import Question from '../models/Question.js';
import QuizAttempt from '../models/QuizAttempt.js';

export const getResultController = async (req, res) => {
  try {
    const { resultId } = req.params;
    const userId = req.user.userId;

    const result = await QuizResult.findById(resultId)
      .populate('userId', 'name email')
      .populate('quizId', 'title')
      .populate('attemptId');

    if (!result) {
      return res.status(404).json({ success: false, message: 'Result not found' });
    }

    // Check ownership or admin access
    if (result.userId._id.toString() !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getUserResultsController = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { quizId, limit = 10, page = 1 } = req.query;

    let filter = { userId };
    if (quizId) filter.quizId = quizId;

    const skip = (page - 1) * limit;

    const results = await QuizResult.find(filter)
      .populate('quizId', 'title category')
      .sort('-createdAt')
      .limit(limit)
      .skip(skip);

    const total = await QuizResult.countDocuments(filter);

    res.json({
      success: true,
      data: results,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getUserAnalyticsController = async (req, res) => {
  try {
    const userId = req.user.userId;

    const results = await QuizResult.find({ userId }).populate('quizId', 'title');

    const analytics = calculateAnalytics(results);

    // Group by quiz
    const quizAnalytics = {};
    results.forEach(result => {
      const quizTitle = result.quizId.title;
      if (!quizAnalytics[quizTitle]) {
        quizAnalytics[quizTitle] = {
          attempts: 0,
          scores: [],
          bestScore: 0,
          averageScore: 0
        };
      }
      quizAnalytics[quizTitle].attempts++;
      quizAnalytics[quizTitle].scores.push(result.percentage);
      quizAnalytics[quizTitle].bestScore = Math.max(quizAnalytics[quizTitle].bestScore, result.percentage);
    });

    // Calculate averages
    Object.keys(quizAnalytics).forEach(quiz => {
      const scores = quizAnalytics[quiz].scores;
      quizAnalytics[quiz].averageScore = Math.round(scores.reduce((a, b) => a + b) / scores.length * 100) / 100;
    });

    res.json({
      success: true,
      data: {
        overallAnalytics: analytics,
        quizAnalytics
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getDetailedResultController = async (req, res) => {
  try {
    const { resultId } = req.params;
    const userId = req.user.userId;

    const result = await QuizResult.findById(resultId);
    if (!result) {
      return res.status(404).json({ success: false, message: 'Result not found' });
    }

    if (result.userId.toString() !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    // Get attempt details
    const attempt = await QuizAttempt.findById(result.attemptId);
    if (!attempt) {
      return res.status(404).json({ success: false, message: 'Attempt not found' });
    }

    // Get questions for details
    const questions = await Question.find({ _id: { $in: attempt.responses.map(r => r.questionId) } });

    // Build detailed response
    const detailedResponses = attempt.responses.map(response => {
      const question = questions.find(q => q._id.toString() === response.questionId.toString());
      return {
        questionId: question._id,
        questionText: question.text,
        questionType: question.type,
        selected: response.selectedAnswer,
        correct: question.correctAnswer,
        isCorrect: response.isCorrect,
        pointsEarned: response.pointsEarned,
        totalPoints: question.points,
        explanation: question.explanation
      };
    });

    res.json({
      success: true,
      data: {
        result,
        responses: detailedResponses
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
