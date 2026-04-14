import Quiz from '../models/Quiz.js';
import Question from '../models/Question.js';

export const createQuizController = async (req, res) => {
  try {
    const { title, description, difficulty, category, timeLimit } = req.body;
    const createdBy = req.user.userId;

    const quiz = new Quiz({
      title,
      description,
      difficulty,
      category,
      timeLimit,
      createdBy
    });

    await quiz.save();

    res.status(201).json({
      success: true,
      message: 'Quiz created successfully',
      data: quiz
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getQuizzesController = async (req, res) => {
  try {
    const { category, difficulty, sort = '-createdAt' } = req.query;
    
    let filter = { isPublished: true };
    if (category) filter.category = category;
    if (difficulty) filter.difficulty = difficulty;

    const quizzes = await Quiz.find(filter)
      .populate('createdBy', 'name email')
      .sort(sort)
      .lean();

    res.json({
      success: true,
      data: quizzes
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyQuizzesController = async (req, res) => {
  try {
    const userId = req.user.userId;
    const quizzes = await Quiz.find({ createdBy: userId })
      .populate('questions')
      .sort('-createdAt');

    res.json({
      success: true,
      data: quizzes
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getQuizByIdController = async (req, res) => {
  try {
    const { id } = req.params;
    const quiz = await Quiz.findById(id)
      .populate('createdBy', 'name email')
      .populate('questions');

    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    res.json({
      success: true,
      data: quiz
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateQuizController = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, difficulty, category, timeLimit, isPublished } = req.body;

    const quiz = await Quiz.findById(id);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    // Check if user is the creator
    if (quiz.createdBy.toString() !== req.user.userId) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    // Update fields
    if (title) quiz.title = title;
    if (description) quiz.description = description;
    if (difficulty) quiz.difficulty = difficulty;
    if (category) quiz.category = category;
    if (timeLimit !== undefined) quiz.timeLimit = timeLimit;
    if (isPublished !== undefined) quiz.isPublished = isPublished;
    quiz.updatedAt = new Date();

    await quiz.save();

    res.json({
      success: true,
      message: 'Quiz updated successfully',
      data: quiz
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteQuizController = async (req, res) => {
  try {
    const { id } = req.params;
    const quiz = await Quiz.findById(id);

    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    // Check if user is the creator
    if (quiz.createdBy.toString() !== req.user.userId) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    // Delete associated questions
    await Question.deleteMany({ quizId: id });

    // Delete quiz
    await Quiz.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Quiz deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const publishQuizController = async (req, res) => {
  try {
    const { id } = req.params;
    const quiz = await Quiz.findById(id);

    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    // Check if user is the creator
    if (quiz.createdBy.toString() !== req.user.userId) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    // Check if quiz has questions
    if (quiz.questions.length === 0) {
      return res.status(400).json({ success: false, message: 'Quiz must have at least one question' });
    }

    quiz.isPublished = true;
    await quiz.save();

    res.json({
      success: true,
      message: 'Quiz published successfully',
      data: quiz
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
