const express = require('express');
const router = express.Router();
const Quiz = require('../models/Quiz');
const Result = require('../models/Result');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/quizzes
// @desc    Get all public quizzes with filters
router.get('/', async (req, res) => {
  try {
    const { subject, difficulty, search, page = 1, limit = 12, sort = 'newest' } = req.query;
    const query = { isPublic: true, status: 'published' };

    if (subject) query.subject = { $regex: subject, $options: 'i' };
    if (difficulty) query.difficulty = difficulty;
    if (search) query.$text = { $search: search };

    const sortMap = {
      newest: { createdAt: -1 },
      popular: { 'stats.totalAttempts': -1 },
      title: { title: 1 }
    };

    const total = await Quiz.countDocuments(query);
    const quizzes = await Quiz.find(query)
      .populate('creator', 'name')
      .sort(sortMap[sort] || sortMap.newest)
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .select('-questions.options.isCorrect -questions.correctAnswer');

    res.json({
      success: true,
      quizzes,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @route   GET /api/quizzes/my
// @desc    Get user's quizzes
router.get('/my', protect, async (req, res) => {
  try {
    const quizzes = await Quiz.find({ creator: req.user.id })
      .sort({ createdAt: -1 })
      .select('-questions.options.isCorrect');
    res.json({ success: true, quizzes });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @route   GET /api/quizzes/:id
// @desc    Get quiz by ID (without answers for students)
router.get('/:id', async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('creator', 'name email');

    if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

    // Hide correct answers unless creator
    const isCreator = req.user && req.user.id === quiz.creator._id.toString();
    if (!isCreator) {
      const sanitized = quiz.toObject();
      sanitized.questions = sanitized.questions.map(q => ({
        ...q,
        options: q.options.map(o => ({ text: o.text, _id: o._id })),
        correctAnswer: undefined
      }));
      return res.json({ success: true, quiz: sanitized });
    }

    res.json({ success: true, quiz });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @route   POST /api/quizzes
// @desc    Create new quiz
router.post('/', protect, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const quiz = await Quiz.create({ ...req.body, creator: req.user.id });
    res.status(201).json({ success: true, quiz });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// @route   PUT /api/quizzes/:id
// @desc    Update quiz
router.put('/:id', protect, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

    if (quiz.creator.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to update this quiz' });
    }

    const updated = await Quiz.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true
    });
    res.json({ success: true, quiz: updated });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// @route   DELETE /api/quizzes/:id
// @desc    Delete quiz
router.delete('/:id', protect, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

    if (quiz.creator.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this quiz' });
    }

    await quiz.deleteOne();
    res.json({ success: true, message: 'Quiz deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @route   GET /api/quizzes/:id/leaderboard
// @desc    Get quiz leaderboard
router.get('/:id/leaderboard', async (req, res) => {
  try {
    const results = await Result.find({ quiz: req.params.id, status: 'completed' })
      .populate('user', 'name')
      .sort({ 'score.percentage': -1 })
      .limit(10)
      .select('user score timeStats attemptNumber');

    res.json({ success: true, leaderboard: results });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
