import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import './dashboard.css';

export const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome, {user?.name}! 👋</h1>
        <p>Your Learning Dashboard</p>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-card clickable" onClick={() => navigate('/quizzes')}>
          <div className="card-icon">📝</div>
          <h2>Available Quizzes</h2>
          <p>Browse and take quizzes created by teachers. Test your knowledge and track progress.</p>
          <div className="card-action">Start Learning →</div>
        </div>

        <div className="dashboard-card clickable" onClick={() => navigate('/analytics')}>
          <div className="card-icon">📊</div>
          <h2>My Analytics</h2>
          <p>View your performance metrics, progress trends, and areas for improvement.</p>
          <div className="card-action">View Analytics →</div>
        </div>

        <div className="dashboard-card clickable" onClick={() => navigate('/leaderboard')}>
          <div className="card-icon">🏆</div>
          <h2>Leaderboard</h2>
          <p>Check your ranking among other students and see the top performers.</p>
          <div className="card-action">View Rankings →</div>
        </div>

        <div className="dashboard-card">
          <div className="card-icon">ℹ️</div>
          <h2>Quick Stats</h2>
          <div className="quick-stats">
            <div className="stat-item">
              <span className="stat-value">0</span>
              <span className="stat-label">Quizzes Taken</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">--</span>
              <span className="stat-label">Average Score</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
