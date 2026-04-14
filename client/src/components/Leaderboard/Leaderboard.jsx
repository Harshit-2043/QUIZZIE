import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { leaderboardAPI } from '../../services/authService';
import './leaderboard.css';

export const Leaderboard = () => {
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState([]);
  const [userRank, setUserRank] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [type, setType] = useState('overall');

  useEffect(() => {
    fetchLeaderboard();
    fetchUserRank();
  }, [type]);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const response = await leaderboardAPI.getLeaderboard(null, 100, type);
      setLeaderboard(response.data.data);
      setError('');
    } catch (err) {
      setError('Failed to load leaderboard');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserRank = async () => {
    try {
      const response = await leaderboardAPI.getUserRank(null, type);
      setUserRank(response.data.data);
    } catch (err) {
      console.error('Failed to get user rank:', err);
    }
  };

  return (
    <div className="container">
      <div className="leaderboard-header">
        <h1>Leaderboard</h1>

        {userRank && (
          <div className="user-rank-card">
            <p>Your Rank: <strong>#{userRank.rank}</strong> out of {userRank.totalRanked}</p>
          </div>
        )}
      </div>

      <div className="leaderboard-type-selector">
        <button 
          className={`btn ${type === 'overall' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setType('overall')}
        >
          Overall Leaderboard
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {loading && <div className="loading">Loading leaderboard...</div>}

      {!loading && leaderboard.length === 0 && (
        <p>No leaderboard data available yet.</p>
      )}

      {!loading && leaderboard.length > 0 && (
        <div className="leaderboard-table-wrapper">
          <table className="leaderboard-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Name</th>
                {type === 'overall' ? (
                  <>
                    <th>Avg Score</th>
                    <th>Attempts</th>
                    <th>Passed</th>
                  </>
                ) : (
                  <>
                    <th>Best Score</th>
                    <th>Attempts</th>
                    <th>Avg Score</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((entry) => (
                <tr key={entry.userId} className={entry.rank <= 3 ? `rank-${entry.rank}` : ''}>
                  <td className="rank-cell">
                    {entry.rank <= 3 ? (
                      <span className="medal">
                        {entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : '🥉'}
                      </span>
                    ) : (
                      entry.rank
                    )}
                  </td>
                  <td className="name-cell">{entry.name}</td>
                  {type === 'overall' ? (
                    <>
                      <td>{entry.averagePercentage.toFixed(1)}%</td>
                      <td>{entry.totalAttempts}</td>
                      <td>{entry.passCount}</td>
                    </>
                  ) : (
                    <>
                      <td>{entry.bestScore.toFixed(1)}%</td>
                      <td>{entry.attempts}</td>
                      <td>{entry.averageScore.toFixed(1)}%</td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <button onClick={() => navigate('/dashboard')} className="btn-secondary">
        Back to Dashboard
      </button>
    </div>
  );
};
