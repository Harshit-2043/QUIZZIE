const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Result = require('../models/Result');
const { protect } = require('../middleware/auth');

// @route   GET /api/users/leaderboard
// @desc    Global leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    const users = await User.find({ isActive: true })
      .sort({ 'stats.totalPoints': -1 })
      .limit(20)
      .select('name stats.totalPoints stats.totalQuizzes stats.averageScore stats.streak');

    res.json({ success: true, leaderboard: users });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @route   GET /api/users/dashboard
// @desc    User dashboard stats
router.get('/dashboard', protect, async (req, res) => {
  try {
    const recentResults = await Result.find({ user: req.user.id, status: 'completed' })
      .populate('quiz', 'title subject')
      .sort({ createdAt: -1 })
      .limit(5);

    const performanceBySubject = await Result.aggregate([
      { $match: { user: req.user._id, status: 'completed' } },
      { $lookup: { from: 'quizzes', localField: 'quiz', foreignField: '_id', as: 'quizData' } },
      { $unwind: '$quizData' },
      { $group: {
        _id: '$quizData.subject',
        avgScore: { $avg: '$score.percentage' },
        count: { $sum: 1 }
      }},
      { $sort: { avgScore: -1 } }
    ]);

    const weeklyActivity = await Result.aggregate([
      { $match: {
        user: req.user._id,
        status: 'completed',
        createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
      }},
      { $group: {
        _id: { $dayOfWeek: '$createdAt' },
        count: { $sum: 1 },
        avgScore: { $avg: '$score.percentage' }
      }}
    ]);

    res.json({
      success: true,
      stats: req.user.stats,
      recentResults,
      performanceBySubject,
      weeklyActivity,
      achievements: req.user.achievements
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
