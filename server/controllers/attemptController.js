import QuizAttempt from '../models/QuizAttempt.js';
import QuizResult from '../models/QuizResult.js';
import Quiz from '../models/Quiz.js';
import Question from '../models/Question.js';
import { calculateScore } from '../services/scoreService.js';

export const startAttemptController = async (req, res) => {
  try {
    const { quizId } = req.body;
    const userId = req.user.userId;

    // Verify quiz exists
    const quiz = await Quiz.findById(quizId).populate('questions');
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    if (!quiz.isPublished) {
      return res.status(403).json({ success: false, message: 'This quiz is not published' });
    }

    // Create new attempt
    const attempt = new QuizAttempt({
      userId,
      quizId,
      startTime: new Date(),
      status: 'in-progress'
    });

    await attempt.save();

    // Return quiz with questions (without answers revealed)
    const quizData = {
      _id: quiz._id,
      title: quiz.title,
      description: quiz.description,
      timeLimit: quiz.timeLimit,
      totalPoints: quiz.totalPoints,
      questions: quiz.questions.map(q => ({
        _id: q._id,
        type: q.type,
        text: q.text,
        options: q.options.map(opt => ({ text: opt.text })), // Don't send isCorrect
        points: q.points,
        order: q.order
      }))
    };

    res.status(201).json({
      success: true,
      message: 'Attempt started',
      data: {
        attemptId: attempt._id,
        quiz: quizData
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const submitAttemptController = async (req, res) => {
  try {
    const { attemptId } = req.params;
    const { responses } = req.body;
    const userId = req.user.userId;

    // Find attempt
    const attempt = await QuizAttempt.findById(attemptId);
    if (!attempt) {
      return res.status(404).json({ success: false, message: 'Attempt not found' });
    }

    // Security check: verify user owns this attempt
    if (attempt.userId.toString() !== userId) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    if (attempt.status !== 'in-progress') {
      return res.status(400).json({ success: false, message: 'Attempt is no longer in progress' });
    }

    // Fetch quiz to validate time limit
    const quiz = await Quiz.findById(attempt.quizId).populate('questions');

    // Check time limit
    const timeElued = (new Date() - attempt.startTime) / 1000 / 60; // in minutes
    if (quiz.timeLimit > 0 && timeElued > quiz.timeLimit) {
      return res.status(400).json({ success: false, message: 'Time limit exceeded' });
    }

    // Validate and score responses
    const scoredResponses = responses.map(response => {
      const question = quiz.questions.find(q => q._id.toString() === response.questionId);
      if (!question) {
        throw new Error(`Question ${response.questionId} not found`);
      }

      const isCorrect = question.correctAnswer === response.selectedAnswer;
      const pointsEarned = isCorrect ? question.points : 0;

      return {
        questionId: question._id,
        selectedAnswer: response.selectedAnswer,
        isCorrect,
        pointsEarned
      };
    });

    // Update attempt
    attempt.responses = scoredResponses;
    attempt.endTime = new Date();
    attempt.status = 'submitted';
    await attempt.save();

    // Calculate score
    const scoreData = calculateScore(scoredResponses, quiz.questions);
    const timeTaken = Math.round((attempt.endTime - attempt.startTime) / 1000);
    const isPass = scoreData.percentage >= 60;

    // Create result
    const result = new QuizResult({
      userId,
      quizId: attempt.quizId,
      attemptId: attemptId,
      score: scoreData.score,
      totalPoints: scoreData.totalPoints,
      percentage: scoreData.percentage,
      timeTaken,
      isPass,
      detailedAnalysis: {
        correctAnswers: scoreData.correctAnswers,
        wrongAnswers: scoreData.totalQuestions - scoreData.correctAnswers,
        skippedQuestions: 0
      }
    });

    await result.save();

    res.json({
      success: true,
      message: 'Attempt submitted successfully',
      data: {
        result: {
          score: scoreData.score,
          totalPoints: scoreData.totalPoints,
          percentage: scoreData.percentage,
          timeTaken,
          isPass,
          correctAnswers: scoreData.correctAnswers,
          totalQuestions: scoreData.totalQuestions
        },
        resultId: result._id
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAttemptController = async (req, res) => {
  try {
    const { attemptId } = req.params;
    const userId = req.user.userId;

    const attempt = await QuizAttempt.findById(attemptId).populate('quizId');

    if (!attempt) {
      return res.status(404).json({ success: false, message: 'Attempt not found' });
    }

    // Only allow user to view their own attempts
    if (attempt.userId.toString() !== userId) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    res.json({
      success: true,
      data: attempt
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAttemptHistoryController = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { quizId } = req.query;

    let filter = { userId };
    if (quizId) filter.quizId = quizId;

    const attempts = await QuizAttempt.find(filter)
      .populate('quizId', 'title')
      .sort('-createdAt');

    res.json({
      success: true,
      data: attempts
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
