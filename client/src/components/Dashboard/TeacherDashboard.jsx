import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import './dashboard.css';

export const TeacherDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome, {user?.name}! 👋</h1>
        <p>Teacher Control Panel</p>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-card clickable" onClick={() => navigate('/create-quiz')}>
          <div className="card-icon">✏️</div>
          <h2>Create New Quiz</h2>
          <p>Create new quizzes for your students with custom questions and settings.</p>
          <div className="card-action">Create Quiz →</div>
        </div>

        <div className="dashboard-card clickable" onClick={() => navigate('/my-quizzes')}>
          <div className="card-icon">📚</div>
          <h2>My Quizzes</h2>
          <p>Manage, edit, and organize your created quizzes. View student responses.</p>
          <div className="card-action">Manage Quizzes →</div>
        </div>

        <div className="dashboard-card clickable" onClick={() => navigate('/my-quizzes')}>
          <div className="card-icon">🤖</div>
          <h2>AI Quiz Generator</h2>
          <p>Generate quiz questions automatically using AI. Save time on content creation.</p>
          <div className="card-action">Generate Quizzes →</div>
        </div>

        <div className="dashboard-card clickable" onClick={() => navigate('/analytics')}>
          <div className="card-icon">📈</div>
          <h2>Student Analytics</h2>
          <p>Track student performance, view detailed analytics, and identify learning gaps.</p>
          <div className="card-action">View Analytics →</div>
        </div>
      </div>
    </div>
  );
};
