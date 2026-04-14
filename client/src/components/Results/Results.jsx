import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { resultAPI } from '../../services/authService';
import './results.css';

export const QuizResults = () => {
  const { resultId } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchResult();
  }, [resultId]);

  const fetchResult = async () => {
    try {
      setLoading(true);
      const response = await resultAPI.getResult(resultId);
      setResult(response.data.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load results');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container"><div className="loading">Loading results...</div></div>;
  }

  if (error) {
    return (
      <div className="container">
        <div className="alert alert-danger">{error}</div>
        <button onClick={() => navigate('/quizzes')} className="btn-primary">Back to Quizzes</button>
      </div>
    );
  }

  if (!result) {
    return <div className="container"><p>Results not found</p></div>;
  }

  const scorePercentage = Math.round(result.percentage);
  const statusColor = result.isPass ? 'success' : 'danger';

  return (
    <div className="container">
      <div className="results-container">
        <h1>Quiz Results</h1>

        <div className={`results-card ${statusColor}`}>
          <div className="score-display">
            <div className="score-circle">
              <span className="score-value">{scorePercentage}%</span>
              <span className="score-label">Score</span>
            </div>

            <div className="results-details">
              <h2>{result.isPass ? '✓ Passed!' : '✗ Failed'}</h2>
              <p className="quiz-name">{result.quizId?.title}</p>
              
              <div className="results-stats">
                <div className="stat">
                  <span className="stat-label">Points</span>
                  <span className="stat-value">{result.score}/{result.totalPoints}</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Time Taken</span>
                  <span className="stat-value">{Math.floor(result.timeTaken / 60)}m {result.timeTaken % 60}s</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Correct Answers</span>
                  <span className="stat-value">{result.detailedAnalysis.correctAnswers}</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Wrong Answers</span>
                  <span className="stat-value">{result.detailedAnalysis.wrongAnswers}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="results-actions">
          <button 
            onClick={() => navigate(`/results/${resultId}/detailed`)}
            className="btn-primary"
          >
            View Detailed Review
          </button>
          <button 
            onClick={() => navigate('/quizzes')}
            className="btn-secondary"
          >
            Take Another Quiz
          </button>
          <button 
            onClick={() => navigate('/analytics')}
            className="btn-secondary"
          >
            View Analytics
          </button>
        </div>
      </div>
    </div>
  );
};

export const DetailedResults = () => {
  const { resultId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDetailedResults();
  }, [resultId]);

  const fetchDetailedResults = async () => {
    try {
      setLoading(true);
      const response = await resultAPI.getDetailedResult(resultId);
      setData(response.data.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load detailed results');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container"><div className="loading">Loading...</div></div>;
  }

  if (error) {
    return (
      <div className="container">
        <div className="alert alert-danger">{error}</div>
        <button onClick={() => navigate('/quizzes')} className="btn-primary">Back</button>
      </div>
    );
  }

  if (!data) {
    return <div className="container"><p>Data not found</p></div>;
  }

  const { result, responses } = data;

  return (
    <div className="container">
      <div className="detailed-results">
        <h1>Detailed Review - {result.quizId?.title}</h1>

        <div className="review-summary">
          <div className="summary-card">
            <h3>Score: {Math.round(result.percentage)}%</h3>
            <p>{result.detailedAnalysis.correctAnswers} out of {result.detailedAnalysis.correctAnswers + result.detailedAnalysis.wrongAnswers} correct</p>
          </div>
        </div>

        <div className="questions-review">
          {responses.map((response, idx) => (
            <div key={idx} className={`review-question ${response.isCorrect ? 'correct' : 'incorrect'}`}>
              <div className="question-header">
                <h4>Question {idx + 1}: {response.questionText}</h4>
                <span className={`status-badge ${response.isCorrect ? 'success' : 'danger'}`}>
                  {response.isCorrect ? '✓ Correct' : '✗ Incorrect'}
                </span>
              </div>

              <div className="question-details">
                <p><strong>Your Answer:</strong> {response.selected}</p>
                {!response.isCorrect && (
                  <p><strong>Correct Answer:</strong> {response.correct}</p>
                )}
                <p><strong>Points:</strong> {response.pointsEarned}/{response.totalPoints}</p>
                {response.explanation && (
                  <p className="explanation"><strong>Explanation:</strong> {response.explanation}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="actions">
          <button onClick={() => navigate('/quizzes')} className="btn-primary">
            Back to Quizzes
          </button>
        </div>
      </div>
    </div>
  );
};

export const Analytics = () => {
  const navigate = useNavigate();
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await resultAPI.getUserAnalytics();
      setAnalyticsData(response.data.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container"><div className="loading">Loading analytics...</div></div>;
  }

  if (error) {
    return (
      <div className="container">
        <div className="alert alert-danger">{error}</div>
      </div>
    );
  }

  if (!analyticsData) {
    return <div className="container"><p>No analytics data available</p></div>;
  }

  const { overallAnalytics, quizAnalytics } = analyticsData;

  return (
    <div className="container">
      <h1>Your Learning Analytics</h1>

      <div className="analytics-summary">
        <div className="metric-card">
          <h3>{overallAnalytics.totalAttempts}</h3>
          <p>Total Quizzes Attempted</p>
        </div>
        <div className="metric-card">
          <h3>{overallAnalytics.averageScore.toFixed(1)}%</h3>
          <p>Average Score</p>
        </div>
        <div className="metric-card">
          <h3>{overallAnalytics.passCount}</h3>
          <p>Quizzes Passed</p>
        </div>
        <div className="metric-card">
          <h3>{overallAnalytics.highestScore.toFixed(1)}%</h3>
          <p>Highest Score</p>
        </div>
      </div>

      <div className="quiz-analytics">
        <h2>Performance by Quiz</h2>
        {Object.keys(quizAnalytics).length === 0 ? (
          <p>No quiz attempts yet</p>
        ) : (
          <div className="quiz-cards">
            {Object.entries(quizAnalytics).map(([quizName, stats]) => (
              <div key={quizName} className="quiz-stat-card">
                <h3>{quizName}</h3>
                <div className="stat-row">
                  <span>Attempts:</span>
                  <strong>{stats.attempts}</strong>
                </div>
                <div className="stat-row">
                  <span>Best Score:</span>
                  <strong>{stats.bestScore.toFixed(1)}%</strong>
                </div>
                <div className="stat-row">
                  <span>Average Score:</span>
                  <strong>{stats.averageScore.toFixed(1)}%</strong>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <button onClick={() => navigate('/dashboard')} className="btn-primary">
        Back to Dashboard
      </button>
    </div>
  );
};
