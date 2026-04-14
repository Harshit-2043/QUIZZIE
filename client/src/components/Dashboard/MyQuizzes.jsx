import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { quizAPI } from '../../services/authService';
import './dashboard.css';

export const MyQuizzes = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchMyQuizzes();
  }, []);

  const fetchMyQuizzes = async () => {
    try {
      setLoading(true);
      const response = await quizAPI.getMyQuizzes();
      setQuizzes(response.data.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  };

  const handlePublishQuiz = async (quizId) => {
    try {
      await quizAPI.publishQuiz(quizId);
      fetchMyQuizzes();
      alert('Quiz published successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to publish quiz');
    }
  };

  const handleDeleteQuiz = async (quizId) => {
    if (!window.confirm('Are you sure you want to delete this quiz?')) {
      return;
    }

    try {
      await quizAPI.deleteQuiz(quizId);
      fetchMyQuizzes();
      alert('Quiz deleted successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete quiz');
    }
  };

  return (
    <div className="container">
      <div className="my-quizzes-header">
        <h1>My Quizzes</h1>
        <button onClick={() => navigate('/create-quiz')} className="btn-primary">
          + Create New Quiz
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {loading && <div className="loading">Loading your quizzes...</div>}

      {!loading && quizzes.length === 0 && (
        <div className="empty-state">
          <p>You haven't created any quizzes yet.</p>
          <button onClick={() => navigate('/create-quiz')} className="btn-primary">
            Create Your First Quiz
          </button>
        </div>
      )}

      {!loading && quizzes.length > 0 && (
        <div className="quizzes-table-wrapper">
          <table className="quizzes-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Questions</th>
                <th>Difficulty</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {quizzes.map(quiz => (
                <tr key={quiz._id}>
                  <td className="quiz-title">{quiz.title}</td>
                  <td>{quiz.category}</td>
                  <td>{quiz.questions?.length || 0}</td>
                  <td>
                    <span className={`badge badge-${quiz.difficulty}`}>
                      {quiz.difficulty}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${quiz.isPublished ? 'published' : 'draft'}`}>
                      {quiz.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="actions-cell">
                    <button 
                      onClick={() => navigate(`/quiz/${quiz._id}`)} 
                      className="btn-small btn-info"
                      title="Preview Quiz"
                    >
                      👁️
                    </button>
                    {!quiz.isPublished && (
                      <button 
                        onClick={() => handlePublishQuiz(quiz._id)} 
                        className="btn-small btn-success"
                        title="Publish Quiz"
                      >
                        📤
                      </button>
                    )}
                    <button 
                      onClick={() => navigate(`/edit-quiz/${quiz._id}`)} 
                      className="btn-small btn-primary"
                      title="Edit Quiz"
                    >
                      ✏️
                    </button>
                    <button 
                      onClick={() => handleDeleteQuiz(quiz._id)} 
                      className="btn-small btn-danger"
                      title="Delete Quiz"
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
