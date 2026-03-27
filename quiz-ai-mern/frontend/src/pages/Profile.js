import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { User, Trophy, BookOpen, BarChart3, Zap, Save } from 'lucide-react';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [results, setResults] = useState([]);
  const [loadingResults, setLoadingResults] = useState(true);

  useEffect(() => {
    api.get('/results/my').then(({ data }) => setResults(data.results)).finally(() => setLoadingResults(false));
  }, []);

  const handleSave = async () => {
    if (!name.trim()) return toast.error('Name cannot be empty');
    setSaving(true);
    try {
      await api.put('/auth/update-profile', { name });
      await refreshUser();
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const stats = user?.stats || {};

  return (
    <div className="animate-fade-in" style={{ maxWidth: 800, margin: '0 auto' }}>
      <div className="page-header">
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">Manage your account and view your learning history</p>
      </div>

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        {/* Profile Card */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ width: 64, height: 64, background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-cyan))', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.75rem', fontFamily: 'var(--font-display)', fontWeight: 800, flexShrink: 0 }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 800 }}>{user?.name}</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{user?.email}</div>
              <span style={{ display: 'inline-block', marginTop: '0.25rem', padding: '0.15rem 0.5rem', background: 'rgba(124,58,237,0.15)', borderRadius: 100, fontSize: '0.7rem', fontWeight: 700, color: 'var(--accent-secondary)', textTransform: 'capitalize' }}>{user?.role}</span>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Display Name</label>
            <input type="text" className="form-input" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ width: '100%', justifyContent: 'center' }}>
            {saving ? 'Saving...' : <><Save size={14} /> Save Changes</>}
          </button>
        </div>

        {/* Stats */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 700, marginBottom: '1.25rem' }}>Statistics</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[
              { label: 'Quizzes Completed', value: stats.totalQuizzes || 0, icon: <BookOpen size={16} />, color: 'var(--accent-secondary)' },
              { label: 'Average Score', value: `${stats.averageScore || 0}%`, icon: <BarChart3 size={16} />, color: 'var(--accent-cyan)' },
              { label: 'Total Points', value: (stats.totalPoints || 0).toLocaleString(), icon: <Zap size={16} />, color: 'var(--accent-amber)' },
              { label: 'Achievements', value: user?.achievements?.length || 0, icon: <Trophy size={16} />, color: 'var(--accent-emerald)' },
            ].map(s => (
              <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.625rem 0.875rem', background: 'var(--bg-secondary)', borderRadius: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  <span style={{ color: s.color }}>{s.icon}</span> {s.label}
                </div>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, color: s.color }}>{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent History */}
      <div className="card">
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 700, marginBottom: '1.25rem' }}>Quiz History</h3>
        {loadingResults ? <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}><div className="spinner" /></div> :
          results.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <div className="empty-state-icon">📚</div>
              <h3>No quiz history</h3>
              <p>Complete a quiz to see your results here</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {results.map((r, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: 10 }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{r.quiz?.title}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.775rem' }}>{r.quiz?.subject} • {new Date(r.createdAt).toLocaleDateString()}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, color: r.score.passed ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>{r.score.percentage}%</span>
                    <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', background: r.score.passed ? 'rgba(16,185,129,0.15)' : 'rgba(244,63,94,0.15)', borderRadius: 100, color: r.score.passed ? 'var(--accent-emerald)' : 'var(--accent-rose)', fontWeight: 700 }}>
                      {r.score.passed ? 'PASS' : 'FAIL'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
      </div>
    </div>
  );
}
