import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { Search, Filter, Clock, Users, BookOpen, Sparkles } from 'lucide-react';

export default function QuizList() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', subject: '', difficulty: '', sort: 'newest' });
  const [pagination, setPagination] = useState({ page: 1, total: 0, pages: 1 });

  useEffect(() => {
    fetchQuizzes();
  }, [filters.subject, filters.difficulty, filters.sort, pagination.page]);

  const fetchQuizzes = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: 12,
        ...(filters.search && { search: filters.search }),
        ...(filters.subject && { subject: filters.subject }),
        ...(filters.difficulty && { difficulty: filters.difficulty }),
        sort: filters.sort
      });
      const { data } = await api.get(`/quizzes?${params}`);
      setQuizzes(data.quizzes);
      setPagination(p => ({ ...p, ...data.pagination }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchQuizzes();
  };

  const difficultyColor = { easy: 'var(--accent-emerald)', medium: 'var(--accent-amber)', hard: 'var(--accent-rose)', mixed: 'var(--accent-secondary)' };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Browse Quizzes</h1>
        <p className="page-subtitle">Explore {pagination.total} quizzes across all subjects</p>
      </div>

      {/* Search & Filters */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input type="text" className="form-input" placeholder="Search quizzes..." value={filters.search}
              onChange={e => setFilters({ ...filters, search: e.target.value })}
              style={{ paddingLeft: '2.25rem' }} />
          </div>
          <input type="text" className="form-input" placeholder="Subject..." value={filters.subject}
            onChange={e => setFilters({ ...filters, subject: e.target.value })}
            style={{ width: 150 }} />
          <select className="form-select" value={filters.difficulty} onChange={e => setFilters({ ...filters, difficulty: e.target.value })} style={{ width: 140 }}>
            <option value="">All levels</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
          <select className="form-select" value={filters.sort} onChange={e => setFilters({ ...filters, sort: e.target.value })} style={{ width: 140 }}>
            <option value="newest">Newest</option>
            <option value="popular">Most Popular</option>
            <option value="title">A-Z</option>
          </select>
          <button type="submit" className="btn btn-primary"><Search size={16} /> Search</button>
        </form>
      </div>

      {/* Quiz Grid */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><div className="spinner" /></div>
      ) : quizzes.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-state-icon">🔍</div>
          <h3>No quizzes found</h3>
          <p>Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="grid-auto">
          {quizzes.map(quiz => (
            <Link key={quiz._id} to={`/quizzes/${quiz._id}`} style={{ textDecoration: 'none' }}>
              <div className="card" style={{ cursor: 'pointer', height: '100%', display: 'flex', flexDirection: 'column' }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <span className={`badge badge-${quiz.difficulty}`}>{quiz.difficulty}</span>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {quiz.isAiGenerated && <span className="ai-badge"><Sparkles size={10} /> AI</span>}
                  </div>
                </div>

                {/* Title */}
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem', lineHeight: 1.3 }}>{quiz.title}</h3>

                {/* Subject */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--accent-secondary)', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                  <BookOpen size={13} /> {quiz.subject}
                </div>

                {/* Description */}
                {quiz.description && (
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.825rem', lineHeight: 1.5, flex: 1, marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {quiz.description}
                  </p>
                )}

                <div className="divider" />

                {/* Footer */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.775rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <BookOpen size={12} /> {quiz.questions?.length || 0} questions
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Users size={12} /> {quiz.stats?.totalAttempts || 0} attempts
                  </div>
                  {quiz.settings?.timeLimit > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Clock size={12} /> {quiz.settings.timeLimit}m
                    </div>
                  )}
                </div>

                <div style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  by {quiz.creator?.name || 'Anonymous'}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '2rem' }}>
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
            <button key={p} className={`btn ${p === pagination.page ? 'btn-primary' : 'btn-secondary'} btn-sm`}
              onClick={() => setPagination(prev => ({ ...prev, page: p }))}>
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
