import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { attemptAPI, quizAPI } from '../../services/authService';
import { QuestionRenderer } from './QuestionRenderer';
import { QuizTimer } from './QuizTimer';
import './quiz.css';

export const QuizAttempt = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [attemptId, setAttemptId] = useState(null);
  const [responses, setResponses] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [timeExpired, setTimeExpired] = useState(false);

  useEffect(() => {
    startAttempt();
  }, [quizId]);

  const startAttempt = async () => {
    try {
      setLoading(true);
      const response = await attemptAPI.startAttempt(quizId);
      const { quiz, attemptId } = response.data.data;
      setQuiz(quiz);
      setAttemptId(attemptId);
      
      // Initialize responses object
      const initialResponses = {};
      quiz.questions.forEach(q => {
        initialResponses[q._id] = '';
      });
      setResponses(initialResponses);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to start quiz');
    } finally {
      setLoading(false);
    }
  };

  const handleResponseChange = (questionId, answer) => {
    setResponses({ ...responses, [questionId]: answer });
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleNext = () => {
    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handleSubmit = async () => {
    if (!window.confirm('Are you sure you want to submit? You cannot change answers after submission.')) {
      return;
    }

    try {
      setSubmitting(true);
      const submitResponses = Object.entries(responses).map(([questionId, selectedAnswer]) => ({
        questionId,
        selectedAnswer
      }));

      const response = await attemptAPI.submitAttempt(attemptId, submitResponses);
      navigate(`/results/${response.data.data.resultId}`, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit quiz');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTimeExpired = () => {
    setTimeExpired(true);
    handleSubmit();
  };

  if (loading) {
    return <div className="container"><div className="loading">Loading quiz...</div></div>;
  }

  if (error) {
    return (
      <div className="container">
        <div className="alert alert-danger">{error}</div>
        <button onClick={() => navigate('/quizzes')} className="btn-primary">Back to Quizzes</button>
      </div>
    );
  }

  if (!quiz) {
    return <div className="container"><p>Quiz not found</p></div>;
  }

  const totalQuestions = quiz.questions.length;
  const answeredCount = Object.values(responses).filter(r => r !== '').length;

  return (
    <div className="quiz-attempt-container">
      <div className="quiz-header">
        <div className="quiz-title">
          <h1>{quiz.title}</h1>
          <p>Question {currentQuestion + 1} of {totalQuestions}</p>
        </div>

        {quiz.timeLimit > 0 && (
          <QuizTimer 
            minutes={quiz.timeLimit} 
            onTimeExpired={handleTimeExpired}
          />
        )}
      </div>

      <div className="quiz-progress">
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${((currentQuestion + 1) / totalQuestions) * 100}%` }}
          ></div>
        </div>
        <p>{answeredCount} of {totalQuestions} answered</p>
      </div>

      <div className="quiz-content">
        <QuestionRenderer
          question={quiz.questions[currentQuestion]}
          response={responses[quiz.questions[currentQuestion]._id]}
          onChange={(answer) => handleResponseChange(quiz.questions[currentQuestion]._id, answer)}
        />
      </div>

      <div className="quiz-controls">
        <button 
          onClick={handlePrevious} 
          disabled={currentQuestion === 0}
          className="btn-secondary"
        >
          Previous
        </button>

        <div className="question-selector">
          {quiz.questions.map((q, idx) => (
            <button
              key={q._id}
              onClick={() => setCurrentQuestion(idx)}
              className={`question-btn ${currentQuestion === idx ? 'active' : ''} ${responses[q._id] ? 'answered' : ''}`}
              title={`Q${idx + 1}`}
            >
              {idx + 1}
            </button>
          ))}
        </div>

        {currentQuestion < totalQuestions - 1 ? (
          <button 
            onClick={handleNext}
            className="btn-secondary"
          >
            Next
          </button>
        ) : (
          <button 
            onClick={handleSubmit}
            disabled={submitting || timeExpired}
            className="btn-success"
          >
            {submitting ? 'Submitting...' : 'Submit Quiz'}
          </button>
        )}
      </div>
    </div>
  );
};
