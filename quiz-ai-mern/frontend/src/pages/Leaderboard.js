import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Trophy, Zap, BookOpen, TrendingUp } from 'lucide-react';

export default function Leaderboard() {
  const { user } = useAuth();
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users/leaderboard').then(({ data }) => {
      setLeaderboard(data.leaderboard);
    }).finally(() => setLoading(false));
  }, []);

  const medals = ['🥇', '🥈', '🥉'];
  const rankColors = ['#f59e0b', '#94a3b8', '#cd7f32'];

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><div className="spinner" /></div>;

  return (
    <div className="animate-fade-in" style={{ maxWidth: 700, margin: '0 auto' }}>
      <div className="page-header" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🏆</div>
        <h1 className="page-title">Global Leaderboard</h1>
        <p className="page-subtitle">Top performers on QuizAI</p>
      </div>

      {/* Top 3 */}
      {leaderboard.length >= 3 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '2rem', alignItems: 'flex-end' }}>
          {[leaderboard[1], leaderboard[0], leaderboard[2]].map((entry, i) => {
            const rank = [2, 1, 3][i];
            const height = [130, 160, 110][i];
            return (
              <div key={entry._id} style={{ textAlign: 'center', flex: 1, maxWidth: 180 }}>
                <div style={{ width: 56, height: 56, background: `rgba(${rank === 1 ? '245,158,11' : rank === 2 ? '148,163,184' : '205,127,50'}, 0.2)`, border: `2px solid ${rankColors[rank-1]}`, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.5rem', fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 800 }}>
                  {entry.name?.[0]?.toUpperCase()}
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.875rem', marginBottom: '0.25rem' }}>{entry.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                  {entry.stats?.totalPoints?.toLocaleString()} pts
                </div>
                <div style={{ height, background: `linear-gradient(180deg, rgba(${rank === 1 ? '245,158,11' : rank === 2 ? '148,163,184' : '205,127,50'}, 0.3) 0%, rgba(${rank === 1 ? '245,158,11' : rank === 2 ? '148,163,184' : '205,127,50'}, 0.1) 100%)`, border: `1px solid rgba(${rank === 1 ? '245,158,11' : rank === 2 ? '148,163,184' : '205,127,50'}, 0.3)`, borderRadius: '12px 12px 0 0', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: '0.5rem', fontSize: '1.5rem' }}>
                  {medals[rank-1]}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Table */}
      <div className="card">
        {leaderboard.length === 0 ? (
          <div className="empty-state"><div className="empty-state-icon">🏆</div><h3>No rankings yet</h3><p>Be the first to complete a quiz!</p></div>
        ) : (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '50px 1fr 80px 80px 80px', gap: '0.5rem', padding: '0.5rem 0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: '1px solid var(--border)', marginBottom: '0.5rem' }}>
              <span>#</span><span>Player</span><span style={{ textAlign: 'right' }}>Points</span><span style={{ textAlign: 'right' }}>Quizzes</span><span style={{ textAlign: 'right' }}>Avg</span>
            </div>
            {leaderboard.map((entry, i) => {
              const isCurrentUser = user?.id === entry._id;
              return (
                <div key={entry._id} style={{ display: 'grid', gridTemplateColumns: '50px 1fr 80px 80px 80px', gap: '0.5rem', padding: '0.75rem', borderRadius: 10, background: isCurrentUser ? 'rgba(124,58,237,0.1)' : 'transparent', border: isCurrentUser ? '1px solid rgba(124,58,237,0.2)' : '1px solid transparent', alignItems: 'center', marginBottom: '0.25rem', transition: 'background 0.2s' }}
                  onMouseEnter={e => { if (!isCurrentUser) e.currentTarget.style.background = 'var(--bg-secondary)'; }}
                  onMouseLeave={e => { if (!isCurrentUser) e.currentTarget.style.background = 'transparent'; }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, color: i < 3 ? rankColors[i] : 'var(--text-muted)', fontSize: i < 3 ? '1.1rem' : '0.875rem' }}>
                    {i < 3 ? medals[i] : `#${i + 1}`}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: 36, height: 36, background: `linear-gradient(135deg, hsl(${(i * 47) % 360}, 60%, 55%), hsl(${(i * 47 + 40) % 360}, 60%, 45%))`, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem', flexShrink: 0 }}>
                      {entry.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{entry.name} {isCurrentUser && <span style={{ fontSize: '0.7rem', color: 'var(--accent-secondary)', marginLeft: '0.3rem' }}>(you)</span>}</div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--accent-amber)', fontSize: '0.9rem' }}>
                    {(entry.stats?.totalPoints || 0).toLocaleString()}
                  </div>
                  <div style={{ textAlign: 'right', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                    {entry.stats?.totalQuizzes || 0}
                  </div>
                  <div style={{ textAlign: 'right', color: 'var(--accent-emerald)', fontWeight: 700, fontSize: '0.875rem' }}>
                    {entry.stats?.averageScore || 0}%
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
