const express = require('express');
const router = express.Router();
const Result = require('../models/Result');
const Quiz = require('../models/Quiz');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// @route   POST /api/results/start
// @desc    Start a quiz attempt
router.post('/start', protect, async (req, res) => {
  try {
    const { quizId } = req.body;
    const quiz = await Quiz.findById(quizId);
    if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

    // Check attempt limit
    const attemptCount = await Result.countDocuments({
      user: req.user.id,
      quiz: quizId,
      status: { $in: ['completed', 'timed-out'] }
    });

    if (quiz.settings.maxAttempts && attemptCount >= quiz.settings.maxAttempts) {
      return res.status(400).json({ error: `Maximum ${quiz.settings.maxAttempts} attempts reached` });
    }

    const result = await Result.create({
      user: req.user.id,
      quiz: quizId,
      timeStats: { startedAt: new Date() },
      attemptNumber: attemptCount + 1,
      status: 'in-progress'
    });

    res.status(201).json({ success: true, resultId: result._id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @route   POST /api/results/submit
// @desc    Submit completed quiz
router.post('/submit', protect, async (req, res) => {
  try {
    const { resultId, answers, timeTaken } = req.body;

    const result = await Result.findById(resultId);
    if (!result) return res.status(404).json({ error: 'Result not found' });
    if (result.user.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const quiz = await Quiz.findById(result.quiz);
    if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

    let rawScore = 0;
    let totalPoints = 0;

    const processedAnswers = answers.map(answer => {
      const question = quiz.questions.id(answer.questionId);
      if (!question) return answer;

      totalPoints += question.points || 10;

      let isCorrect = false;
      let pointsEarned = 0;

      if (question.questionType === 'multiple-choice' || question.questionType === 'true-false') {
        const correctOption = question.options.find(o => o.isCorrect);
        isCorrect = correctOption && answer.userAnswer === correctOption.text;
        pointsEarned = isCorrect ? (question.points || 10) : 0;
      } else if (question.questionType === 'short-answer') {
        const correct = question.correctAnswer?.toLowerCase().trim();
        const given = answer.userAnswer?.toLowerCase().trim();
        isCorrect = correct && given && correct === given;
        pointsEarned = isCorrect ? (question.points || 10) : 0;
      }
      // Essay is evaluated by AI separately

      rawScore += pointsEarned;

      return {
        questionId: answer.questionId,
        questionText: question.questionText,
        questionType: question.questionType,
        userAnswer: answer.userAnswer,
        correctAnswer: question.questionType === 'short-answer'
          ? question.correctAnswer
          : question.options.find(o => o.isCorrect)?.text,
        isCorrect,
        pointsEarned,
        pointsPossible: question.points || 10,
        timeTaken: answer.timeTaken || 0
      };
    });

    const percentage = totalPoints > 0 ? Math.round((rawScore / totalPoints) * 100) : 0;
    const passed = percentage >= (quiz.settings.passingScore || 60);

    result.answers = processedAnswers;
    result.score = { raw: rawScore, total: totalPoints, percentage, passed };
    result.timeStats.completedAt = new Date();
    result.timeStats.totalTime = timeTaken || 0;
    result.status = 'completed';

    await result.save();

    // Update quiz stats
    await Quiz.findByIdAndUpdate(quiz._id, {
      $inc: { 'stats.totalAttempts': 1 },
      $set: {
        'stats.averageScore': await Result.aggregate([
          { $match: { quiz: quiz._id, status: 'completed' } },
          { $group: { _id: null, avg: { $avg: '$score.percentage' } } }
        ]).then(r => Math.round(r[0]?.avg || 0))
      }
    });

    // Update user stats
    await req.user.updateStats(rawScore);

    res.json({
      success: true,
      result: {
        id: result._id,
        score: result.score,
        answers: result.answers,
        timeStats: result.timeStats,
        attemptNumber: result.attemptNumber
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @route   GET /api/results/my
// @desc    Get user's results
router.get('/my', protect, async (req, res) => {
  try {
    const results = await Result.find({ user: req.user.id, status: 'completed' })
      .populate('quiz', 'title subject difficulty')
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({ success: true, results });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @route   GET /api/results/:id
// @desc    Get specific result
router.get('/:id', protect, async (req, res) => {
  try {
    const result = await Result.findById(req.params.id)
      .populate('quiz', 'title subject topic difficulty settings')
      .populate('user', 'name email');

    if (!result) return res.status(404).json({ error: 'Result not found' });

    if (result.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized' });
    }

    res.json({ success: true, result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @route   PUT /api/results/:id/ai-analysis
// @desc    Save AI analysis for a result
router.put('/:id/ai-analysis', protect, async (req, res) => {
  try {
    const { aiAnalysis } = req.body;
    const result = await Result.findByIdAndUpdate(
      req.params.id,
      { aiAnalysis: { ...aiAnalysis, analyzedAt: new Date() } },
      { new: true }
    );
    res.json({ success: true, result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
