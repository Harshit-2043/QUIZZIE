import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { BookOpen, Clock, Users, Trophy, Target, Play, Edit, Trash2, CheckCircle, BarChart3, Sparkles } from 'lucide-react';

export default function QuizDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [quizRes, lbRes] = await Promise.all([
          api.get(`/quizzes/${id}`),
          api.get(`/quizzes/${id}/leaderboard`)
        ]);
        setQuiz(quizRes.data.quiz);
        setLeaderboard(lbRes.data.leaderboard);
      } catch (err) {
        toast.error('Quiz not found');
        navigate('/quizzes');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Delete this quiz? This cannot be undone.')) return;
    try {
      await api.delete(`/quizzes/${id}`);
      toast.success('Quiz deleted');
      navigate('/quizzes');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete');
    }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><div className="spinner" /></div>;
  if (!quiz) return null;

  const isCreator = user?.id === quiz.creator?._id;
  const isTeacher = user?.role === 'teacher' || user?.role === 'admin';

  return (
    <div className="animate-fade-in">
      {/* Back */}
      <Link to="/quizzes" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', textDecoration: 'none', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
        ← Back to Quizzes
      </Link>

      <div className="grid-2" style={{ gap: '1.5rem' }}>
        {/* Main Info */}
        <div>
          <div className="card" style={{ marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span className={`badge badge-${quiz.difficulty}`}>{quiz.difficulty}</span>
                {quiz.isAiGenerated && <span className="ai-badge"><Sparkles size={10} /> AI Generated</span>}
                <span className="badge" style={{ background: 'rgba(6,182,212,0.15)', color: 'var(--accent-cyan)' }}>{quiz.status}</span>
              </div>
              {(isCreator || user?.role === 'admin') && (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-danger btn-sm" onClick={handleDelete}><Trash2 size={14} /></button>
                </div>
              )}
            </div>

            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>{quiz.title}</h1>
            <p style={{ color: 'var(--accent-secondary)', fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.75rem' }}>
              <BookOpen size={14} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} />{quiz.subject} {quiz.topic && `— ${quiz.topic}`}
            </p>
            {quiz.description && <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.9rem', marginBottom: '1rem' }}>{quiz.description}</p>}

            <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><BookOpen size={14} /> {quiz.questions?.length} questions</span>
              {quiz.settings?.timeLimit > 0 && <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Clock size={14} /> {quiz.settings.timeLimit} min</span>}
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Target size={14} /> Pass: {quiz.settings?.passingScore || 60}%</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Users size={14} /> {quiz.stats?.totalAttempts || 0} attempts</span>
            </div>
          </div>

          {/* Settings */}
          <div className="card" style={{ marginBottom: '1.25rem' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 700, marginBottom: '1rem' }}>Quiz Settings</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.85rem' }}>
              {[
                ['Shuffle Questions', quiz.settings?.shuffleQuestions ? '✓ Yes' : '✗ No'],
                ['Shuffle Options', quiz.settings?.shuffleOptions ? '✓ Yes' : '✗ No'],
                ['Show Results', quiz.settings?.showResults ? '✓ Yes' : '✗ No'],
                ['Allow Retake', quiz.settings?.allowRetake ? '✓ Yes' : '✗ No'],
                ['Max Attempts', quiz.settings?.maxAttempts || 'Unlimited'],
                ['Avg Score', `${quiz.stats?.averageScore || 0}%`]
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem', background: 'var(--bg-secondary)', borderRadius: 8 }}>
                  <span style={{ color: 'var(--text-muted)' }}>{k}</span>
                  <span style={{ fontWeight: 600, color: v.includes('✓') ? 'var(--accent-emerald)' : v.includes('✗') ? 'var(--accent-rose)' : 'var(--text-primary)' }}>{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Tags */}
          {quiz.tags?.length > 0 && (
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
              {quiz.tags.map(tag => <span key={tag} className="tag">{tag}</span>)}
            </div>
          )}

          {/* CTA */}
          <Link to={`/quizzes/${id}/take`} className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }}>
            <Play size={18} /> Start Quiz
          </Link>
        </div>

        {/* Right Column */}
        <div>
          {/* Questions Preview */}
          <div className="card" style={{ marginBottom: '1.25rem' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 700, marginBottom: '1rem' }}>Questions ({quiz.questions?.length})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: 300, overflowY: 'auto' }}>
              {quiz.questions?.map((q, i) => (
                <div key={i} style={{ display: 'flex', gap: '0.75rem', padding: '0.6rem', background: 'var(--bg-secondary)', borderRadius: 8, fontSize: '0.825rem' }}>
                  <span style={{ background: 'rgba(124,58,237,0.2)', color: 'var(--accent-secondary)', borderRadius: 6, width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0, fontSize: '0.75rem' }}>{i + 1}</span>
                  <span style={{ color: 'var(--text-secondary)', lineHeight: 1.4 }}>{q.questionText?.substring(0, 80)}...</span>
                  <span className={`badge badge-${q.difficulty}`} style={{ flexShrink: 0, alignSelf: 'flex-start' }}>{q.difficulty}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Leaderboard */}
          <div className="card">
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Trophy size={16} style={{ color: 'var(--accent-amber)' }} /> Top Scores
            </h3>
            {leaderboard.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>No attempts yet. Be the first!</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {leaderboard.map((entry, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem', background: i < 3 ? `rgba(${['245,158,11','148,163,184','205,127,50'][i]},0.1)` : 'var(--bg-secondary)', borderRadius: 8 }}>
                    <span style={{ width: 24, textAlign: 'center', fontWeight: 800, color: ['#f59e0b', '#94a3b8', '#cd7f32', 'var(--text-muted)'][Math.min(i, 3)] }}>
                      {['🥇', '🥈', '🥉'][i] || `#${i + 1}`}
                    </span>
                    <span style={{ flex: 1, fontSize: '0.875rem', fontWeight: 500 }}>{entry.user?.name}</span>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, color: 'var(--accent-secondary)' }}>{entry.score?.percentage}%</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
