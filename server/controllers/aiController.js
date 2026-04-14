import { generateQuizWithAI } from '../services/aiService.js';
import Question from '../models/Question.js';
import Quiz from '../models/Quiz.js';

export const generateAIQuizController = async (req, res) => {
  try {
    const { quizId, topic, difficulty, questionCount = 5 } = req.body;
    const userId = req.user.userId;

    // Verify quiz exists and user is owner
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    if (quiz.createdBy.toString() !== userId) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    // Generate questions with AI
    const aiQuestions = await generateQuizWithAI(topic, difficulty, questionCount);

    // Save questions to database
    const savedQuestions = [];
    let totalPoints = 0;

    for (let i = 0; i < aiQuestions.length; i++) {
      const aiQuestion = aiQuestions[i];

      // Ensure options have correct format
      const options = aiQuestion.options.map(opt => ({
        text: opt.text,
        isCorrect: opt.isCorrect
      }));

      const correctAnswer = options.find(opt => opt.isCorrect)?.text;
      if (!correctAnswer) {
        throw new Error(`Question ${i + 1} has no correct answer`);
      }

      const question = new Question({
        quizId,
        type: aiQuestion.type || 'mcq',
        text: aiQuestion.text,
        options,
        correctAnswer,
        explanation: aiQuestion.explanation || '',
        points: aiQuestion.points || 1,
        order: quiz.questions.length + i + 1
      });

      await question.save();
      savedQuestions.push(question);
      quiz.questions.push(question._id);
      totalPoints += question.points;
    }

    // Update quiz
    quiz.totalPoints += totalPoints;
    await quiz.save();

    res.status(201).json({
      success: true,
      message: 'Quiz questions generated successfully',
      data: {
        questionsAdded: savedQuestions.length,
        questions: savedQuestions
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const generateQuestionsPreviewController = async (req, res) => {
  try {
    const { topic, difficulty, questionCount = 5 } = req.body;

    // Generate questions with AI (without saving)
    const aiQuestions = await generateQuizWithAI(topic, difficulty, questionCount);

    res.json({
      success: true,
      message: 'Questions generated (preview)',
      data: aiQuestions
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
