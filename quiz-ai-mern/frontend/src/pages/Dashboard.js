import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { BarChart3, BookOpen, Trophy, Zap, TrendingUp, Clock, CheckCircle, XCircle, ArrowRight } from 'lucide-react';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function Dashboard() {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const { data } = await api.get('/users/dashboard');
        setDashboardData(data);
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}><div className="spinner" /></div>;

  const stats = dashboardData?.stats || user?.stats || {};
  const recentResults = dashboardData?.recentResults || [];
  const subjectData = dashboardData?.performanceBySubject || [];

  const radarData = subjectData.slice(0, 6).map(s => ({
    subject: s._id?.substring(0, 8) || 'Other',
    score: Math.round(s.avgScore || 0)
  }));

  return (
    <div className="animate-fade-in">
      {/* Welcome */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 800 }}>
          Welcome back, {user?.name?.split(' ')[0]}! 👋
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Here's your learning overview.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid-4" style={{ marginBottom: '2rem' }}>
        {[
          { label: 'Quizzes Taken', value: stats.totalQuizzes || 0, icon: <BookOpen size={20} />, color: 'var(--accent-secondary)' },
          { label: 'Average Score', value: `${stats.averageScore || 0}%`, icon: <BarChart3 size={20} />, color: 'var(--accent-cyan)' },
          { label: 'Total Points', value: (stats.totalPoints || 0).toLocaleString(), icon: <Zap size={20} />, color: 'var(--accent-amber)' },
          { label: 'Day Streak', value: stats.streak || 0, icon: <TrendingUp size={20} />, color: 'var(--accent-emerald)' },
        ].map((s, i) => (
          <div key={i} className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: 48, height: 48, background: `${s.color}20`, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', color: s.color, flexShrink: 0 }}>
              {s.icon}
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800 }}>{s.value}</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ marginBottom: '2rem' }}>
        {/* Recent Results */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700 }}>Recent Activity</h2>
            <Link to="/quizzes" className="btn btn-ghost btn-sm" style={{ fontSize: '0.8rem' }}>View all <ArrowRight size={12} /></Link>
          </div>
          {recentResults.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <div className="empty-state-icon">📚</div>
              <h3>No quizzes yet</h3>
              <p>Take your first quiz to see results here!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {recentResults.map((result, i) => (
                <Link key={i} to={`/results/${result._id}`} style={{ textDecoration: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: 10, border: '1px solid var(--border)', transition: 'all 0.2s', cursor: 'pointer' }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-hover)'}
                    onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
                    <div style={{ width: 36, height: 36, borderRadius: 8, background: result.score.passed ? 'rgba(16,185,129,0.15)' : 'rgba(244,63,94,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: result.score.passed ? 'var(--accent-emerald)' : 'var(--accent-rose)', flexShrink: 0 }}>
                      {result.score.passed ? <CheckCircle size={18} /> : <XCircle size={18} />}
                    </div>
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{result.quiz?.title}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{result.quiz?.subject}</div>
                    </div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 800, color: result.score.passed ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
                      {result.score.percentage}%
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Performance by Subject */}
        <div className="card">
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem' }}>Performance by Subject</h2>
          {radarData.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <div className="empty-state-icon">📊</div>
              <h3>No data yet</h3>
              <p>Complete quizzes to see your subject performance</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(124,58,237,0.2)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Radar name="Score" dataKey="score" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.3} />
              </RadarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem' }}>Quick Actions</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
          {[
            { label: 'Browse Quizzes', desc: 'Explore all available quizzes', to: '/quizzes', icon: '🔍', color: '#7c3aed' },
            { label: 'View Leaderboard', desc: 'See top performers', to: '/leaderboard', icon: '🏆', color: '#f59e0b' },
            ...(user?.role !== 'student' ? [
              { label: 'Create Quiz', desc: 'Build a new quiz manually', to: '/create-quiz', icon: '✏️', color: '#10b981' },
              { label: 'AI Generate', desc: 'Let AI create a quiz for you', to: '/ai-generate', icon: '✨', color: '#06b6d4' },
            ] : [])
          ].map((action, i) => (
            <Link key={i} to={action.to} style={{ textDecoration: 'none' }}>
              <div className="card" style={{ padding: '1.25rem', cursor: 'pointer', background: 'var(--bg-secondary)' }}>
                <div style={{ fontSize: '1.75rem', marginBottom: '0.75rem' }}>{action.icon}</div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.25rem' }}>{action.label}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{action.desc}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
