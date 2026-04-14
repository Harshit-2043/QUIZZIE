import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { quizAPI } from '../../services/authService';
import './quiz.css';

export const QuizList = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState({ category: '', difficulty: '' });
  const navigate = useNavigate();

  useEffect(() => {
    fetchQuizzes();
  }, [filter]);

  const fetchQuizzes = async () => {
    try {
      setLoading(true);
      const response = await quizAPI.getAllQuizzes(filter.category, filter.difficulty);
      setQuizzes(response.data.data);
      setError('');
    } catch (err) {
      setError('Failed to load quizzes');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartQuiz = (quizId) => {
    navigate(`/quiz/${quizId}`);
  };

  return (
    <div className="container">
      <h1>Available Quizzes</h1>

      <div className="quiz-filters">
        <div className="filter-group">
          <label>Difficulty</label>
          <select 
            value={filter.difficulty} 
            onChange={(e) => setFilter({ ...filter, difficulty: e.target.value })}
          >
            <option value="">All Levels</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Category</label>
          <input
            type="text"
            placeholder="Search category..."
            value={filter.category}
            onChange={(e) => setFilter({ ...filter, category: e.target.value })}
          />
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {loading && <div className="loading">Loading quizzes...</div>}

      <div className="quiz-grid">
        {quizzes.length === 0 ? (
          <p>No quizzes found. Check back later!</p>
        ) : (
          quizzes.map(quiz => (
            <div key={quiz._id} className="quiz-card">
              <h3>{quiz.title}</h3>
              <p className="quiz-description">{quiz.description}</p>
              
              <div className="quiz-meta">
                <span className={`badge badge-${quiz.difficulty}`}>
                  {quiz.difficulty}
                </span>
                <span className="badge badge-secondary">
                  {quiz.questions?.length || 0} questions
                </span>
                {quiz.timeLimit > 0 && (
                  <span className="badge badge-info">{quiz.timeLimit} min</span>
                )}
              </div>

              <p className="quiz-instructor">By: {quiz.createdBy?.name || 'Unknown'}</p>

              <button 
                className="btn-primary"
                onClick={() => handleStartQuiz(quiz._id)}
              >
                Start Quiz
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
