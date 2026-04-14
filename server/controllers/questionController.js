import Question from '../models/Question.js';
import Quiz from '../models/Quiz.js';

export const addQuestionController = async (req, res) => {
  try {
    const { quizId, type, text, options, correctAnswer, explanation, points } = req.body;

    // Validation
    if (!quizId || !type || !text || !options || !correctAnswer) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }

    // Check quiz exists and user is the owner
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    if (quiz.createdBy.toString() !== req.user.userId) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    // Get the order (next question number)
    const lastQuestion = await Question.findOne({ quizId }).sort('-order');
    const order = lastQuestion ? lastQuestion.order + 1 : 1;

    const question = new Question({
      quizId,
      type,
      text,
      options,
      correctAnswer,
      explanation,
      points: points || 1,
      order
    });

    await question.save();

    // Add question to quiz's questions array
    quiz.questions.push(question._id);
    quiz.totalPoints += (points || 1);
    await quiz.save();

    res.status(201).json({
      success: true,
      message: 'Question added successfully',
      data: question
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateQuestionController = async (req, res) => {
  try {
    const { id } = req.params;
    const { text, options, correctAnswer, explanation, points } = req.body;

    const question = await Question.findById(id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    // Check ownership through quiz
    const quiz = await Quiz.findById(question.quizId);
    if (quiz.createdBy.toString() !== req.user.userId) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    // Update fields
    if (text) question.text = text;
    if (options) question.options = options;
    if (correctAnswer) question.correctAnswer = correctAnswer;
    if (explanation) question.explanation = explanation;
    if (points) {
      const oldPoints = question.points;
      question.points = points;
      quiz.totalPoints = quiz.totalPoints - oldPoints + points;
      await quiz.save();
    }

    await question.save();

    res.json({
      success: true,
      message: 'Question updated successfully',
      data: question
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteQuestionController = async (req, res) => {
  try {
    const { id } = req.params;

    const question = await Question.findById(id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    // Check ownership
    const quiz = await Quiz.findById(question.quizId);
    if (quiz.createdBy.toString() !== req.user.userId) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    // Remove from quiz
    quiz.questions = quiz.questions.filter(q => q.toString() !== id);
    quiz.totalPoints -= question.points;
    await quiz.save();

    // Delete question
    await Question.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Question deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getQuestionsByQuizController = async (req, res) => {
  try {
    const { quizId } = req.params;

    const questions = await Question.find({ quizId }).sort('order');

    res.json({
      success: true,
      data: questions
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
