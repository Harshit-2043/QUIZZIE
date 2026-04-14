import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { quizAPI, questionAPI, aiAPI } from '../../services/authService';
import './quiz.css';

export const CreateQuiz = () => {
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState({
    title: '',
    description: '',
    difficulty: 'medium',
    category: 'General',
    timeLimit: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [quizId, setQuizId] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setQuiz({
      ...quiz,
      [name]: name === 'timeLimit' ? parseInt(value) : value
    });
  };

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');

      const response = await quizAPI.createQuiz(quiz);
      setQuizId(response.data.data._id);
      setSuccessMessage('Quiz created! Add questions now.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create quiz');
    } finally {
      setLoading(false);
    }
  };

  if (quizId) {
    return <AddQuestions quizId={quizId} />;
  }

  return (
    <div className="container">
      <h1>Create New Quiz</h1>

      {error && <div className="alert alert-danger">{error}</div>}
      {successMessage && <div className="alert alert-success">{successMessage}</div>}

      <form onSubmit={handleCreateQuiz} className="quiz-form">
        <div className="form-group">
          <label htmlFor="title">Quiz Title *</label>
          <input
            type="text"
            id="title"
            name="title"
            value={quiz.title}
            onChange={handleChange}
            required
            placeholder="Enter quiz title"
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={quiz.description}
            onChange={handleChange}
            placeholder="Describe what this quiz is about"
            rows="4"
          ></textarea>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="difficulty">Difficulty Level</label>
            <select
              id="difficulty"
              name="difficulty"
              value={quiz.difficulty}
              onChange={handleChange}
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="category">Category</label>
            <input
              type="text"
              id="category"
              name="category"
              value={quiz.category}
              onChange={handleChange}
              placeholder="e.g., Science, History"
            />
          </div>

          <div className="form-group">
            <label htmlFor="timeLimit">Time Limit (minutes)</label>
            <input
              type="number"
              id="timeLimit"
              name="timeLimit"
              value={quiz.timeLimit}
              onChange={handleChange}
              min="0"
              placeholder="0 for no limit"
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Creating...' : 'Create Quiz'}
          </button>
          <button 
            type="button" 
            className="btn-secondary" 
            onClick={() => navigate('/my-quizzes')}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export const AddQuestions = ({ quizId }) => {
  const navigate = useNavigate();
  const [questionType, setQuestionType] = useState('mcq');
  const [question, setQuestion] = useState({
    type: 'mcq',
    text: '',
    points: 1,
    explanation: '',
    options: [
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false }
    ],
    correctAnswer: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showAIGenerator, setShowAIGenerator] = useState(false);

  const handleQuestionChange = (e) => {
    const { name, value } = e.target;
    setQuestion({
      ...question,
      [name]: name === 'points' ? parseInt(value) : value
    });
  };

  const handleOptionChange = (idx, field, value) => {
    const newOptions = [...question.options];
    newOptions[idx][field] = value;
    setQuestion({ ...question, options: newOptions });
  };

  const handleCorrectAnswerChange = (idx) => {
    const selectedOption = question.options[idx];
    const newOptions = question.options.map((opt, i) => ({
      ...opt,
      isCorrect: i === idx
    }));
    setQuestion({
      ...question,
      options: newOptions,
      correctAnswer: selectedOption.text
    });
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    if (!question.text) {
      setError('Question text is required');
      return;
    }
    if (!question.correctAnswer) {
      setError('Please select correct answer');
      return;
    }

    try {
      setLoading(true);
      setError('');

      await questionAPI.addQuestion({
        quizId,
        type: question.type,
        text: question.text,
        options: question.options,
        correctAnswer: question.correctAnswer,
        explanation: question.explanation,
        points: question.points
      });

      setSuccessMessage('Question added successfully!');
      // Reset form
      setQuestion({
        type: 'mcq',
        text: '',
        points: 1,
        explanation: '',
        options: [
          { text: '', isCorrect: false },
          { text: '', isCorrect: false },
          { text: '', isCorrect: false },
          { text: '', isCorrect: false }
        ],
        correctAnswer: ''
      });

      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add question');
    } finally {
      setLoading(false);
    }
  };

  if (showAIGenerator) {
    return <AIQuizGenerator quizId={quizId} onBack={() => setShowAIGenerator(false)} />;
  }

  return (
    <div className="container">
      <h1>Add Questions to Quiz</h1>

      {error && <div className="alert alert-danger">{error}</div>}
      {successMessage && <div className="alert alert-success">{successMessage}</div>}

      <div className="quiz-form-actions">
        <button 
          className="btn-secondary" 
          onClick={() => setShowAIGenerator(true)}
        >
          Generate with AI
        </button>
        <button 
          className="btn-secondary" 
          onClick={() => navigate(`/publish-quiz/${quizId}`)}
        >
          Done - Publish Quiz
        </button>
      </div>

      <form onSubmit={handleAddQuestion} className="quiz-form">
        <div className="form-group">
          <label htmlFor="qtype">Question Type</label>
          <select
            id="qtype"
            value={question.type}
            onChange={(e) => setQuestion({ ...question, type: e.target.value })}
          >
            <option value="mcq">Multiple Choice</option>
            <option value="truefalse">True/False</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="qtext">Question Text *</label>
          <textarea
            id="qtext"
            name="text"
            value={question.text}
            onChange={handleQuestionChange}
            required
            placeholder="Enter your question"
            rows="3"
          ></textarea>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="points">Points</label>
            <input
              type="number"
              id="points"
              name="points"
              value={question.points}
              onChange={handleQuestionChange}
              min="1"
            />
          </div>

          <div className="form-group">
            <label htmlFor="explanation">Explanation</label>
            <textarea
              id="explanation"
              name="explanation"
              value={question.explanation}
              onChange={handleQuestionChange}
              placeholder="Why is this the correct answer?"
              rows="2"
            ></textarea>
          </div>
        </div>

        <div className="options-section">
          <h3>Options</h3>
          {question.options.map((option, idx) => (
            <div key={idx} className="option-input">
              <input
                type="text"
                placeholder={`Option ${idx + 1}`}
                value={option.text}
                onChange={(e) => handleOptionChange(idx, 'text', e.target.value)}
              />
              <label className="correct-check">
                <input
                  type="radio"
                  name="correct"
                  checked={option.isCorrect}
                  onChange={() => handleCorrectAnswerChange(idx)}
                />
                <span>Correct</span>
              </label>
            </div>
          ))}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Adding...' : 'Add Question'}
          </button>
        </div>
      </form>
    </div>
  );
};

export const AIQuizGenerator = ({ quizId, onBack }) => {
  const [aiForm, setAIForm] = useState({
    topic: '',
    difficulty: 'medium',
    questionCount: 5
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [previewQuestions, setPreviewQuestions] = useState(null);
  const [generating, setGenerating] = useState(false);

  const handleAIChange = (e) => {
    const { name, value } = e.target;
    setAIForm({
      ...aiForm,
      [name]: name === 'questionCount' ? parseInt(value) : value
    });
  };

  const handleGeneratePreview = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');

      const response = await aiAPI.generatePreview(
        aiForm.topic,
        aiForm.difficulty,
        aiForm.questionCount
      );

      setPreviewQuestions(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate questions');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAndSave = async () => {
    try {
      setGenerating(true);
      setError('');

      await aiAPI.generateQuiz(
        quizId,
        aiForm.topic,
        aiForm.difficulty,
        aiForm.questionCount
      );

      alert('Questions generated and added to quiz!');
      onBack();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save questions');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="container">
      <h1>AI Quiz Generator</h1>

      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleGeneratePreview} className="quiz-form">
        <div className="form-group">
          <label htmlFor="topic">Topic *</label>
          <input
            type="text"
            id="topic"
            name="topic"
            value={aiForm.topic}
            onChange={handleAIChange}
            required
            placeholder="e.g., Python Programming, World History"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="difficulty">Difficulty</label>
            <select
              id="difficulty"
              name="difficulty"
              value={aiForm.difficulty}
              onChange={handleAIChange}
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="questionCount">Number of Questions</label>
            <input
              type="number"
              id="questionCount"
              name="questionCount"
              value={aiForm.questionCount}
              onChange={handleAIChange}
              min="1"
              max="20"
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Generating...' : 'Generate Preview'}
          </button>
          <button type="button" className="btn-secondary" onClick={onBack}>
            Back
          </button>
        </div>
      </form>

      {previewQuestions && (
        <div className="ai-preview">
          <h2>Preview Generated Questions</h2>
          <div className="questions-preview">
            {previewQuestions.map((q, idx) => (
              <div key={idx} className="preview-question">
                <h4>Q{idx + 1}: {q.text}</h4>
                <ul>
                  {q.options.map((opt, optIdx) => (
                    <li key={optIdx} className={opt.isCorrect ? 'correct' : ''}>
                      {opt.text} {opt.isCorrect && '✓'}
                    </li>
                  ))}
                </ul>
                {q.explanation && (
                  <p className="explanation">Explanation: {q.explanation}</p>
                )}
              </div>
            ))}
          </div>

          <div className="form-actions">
            <button 
              className="btn-success" 
              onClick={handleGenerateAndSave}
              disabled={generating}
            >
              {generating ? 'Saving...' : 'Add These Questions to Quiz'}
            </button>
            <button className="btn-secondary" onClick={() => setPreviewQuestions(null)}>
              Back to Form
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
