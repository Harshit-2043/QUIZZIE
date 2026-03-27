import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { CheckCircle, XCircle, Brain, TrendingUp, BookOpen, Star, MessageSquare, Send, Sparkles, Clock, Target } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function QuizResults() {
  const { id } = useParams();
  const [result, setResult] = useState(null);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [chatMsg, setChatMsg] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    fetchResult();
  }, [id]);

  const fetchResult = async () => {
    try {
      const { data } = await api.get(`/results/${id}`);
      setResult(data.result);
      if (data.result.aiAnalysis?.overallFeedback) {
        setAiAnalysis(data.result.aiAnalysis);
      }
    } catch (err) {
      toast.error('Result not found');
    } finally {
      setLoading(false);
    }
  };

  const runAiAnalysis = async () => {
    if (!result) return;
    setAnalyzing(true);
    try {
      const { data } = await api.post('/ai/analyze-performance', {
        answers: result.answers,
        quizTitle: result.quiz?.title,
        subject: result.quiz?.subject,
        score: result.score,
        totalQuestions: result.answers.length
      });

      const analysis = data.analysis;
      await api.put(`/results/${id}/ai-analysis`, { aiAnalysis: analysis });
      setAiAnalysis(analysis);
      toast.success('AI analysis complete!');
    } catch (err) {
      toast.error('Failed to get AI analysis');
    } finally {
      setAnalyzing(false);
    }
  };

  const sendChatMessage = async () => {
    if (!chatMsg.trim()) return;
    const msg = chatMsg;
    setChatMsg('');
    const newHistory = [...chatHistory, { role: 'user', content: msg }];
    setChatHistory(newHistory);
    setChatLoading(true);
    try {
      const context = `Quiz: ${result.quiz?.title}, Subject: ${result.quiz?.subject}, Score: ${result.score?.percentage}%, Questions: ${result.answers?.length}`;
      const { data } = await api.post('/ai/chat', { message: msg, context, history: newHistory });
      setChatHistory(h => [...h, { role: 'assistant', content: data.reply }]);
    } catch {
      toast.error('Chat failed');
    } finally {
      setChatLoading(false);
    }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><div className="spinner" /></div>;
  if (!result) return null;

  const { score, answers, quiz, timeStats } = result;
  const correct = answers?.filter(a => a.isCorrect).length || 0;
  const incorrect = (answers?.length || 0) - correct;
  const pieData = [{ name: 'Correct', value: correct }, { name: 'Incorrect', value: incorrect }];
  const formatTime = (secs) => secs ? `${Math.floor(secs / 60)}m ${secs % 60}s` : 'N/A';

  const scoreColor = score.percentage >= 80 ? 'var(--accent-emerald)' : score.percentage >= 60 ? 'var(--accent-amber)' : 'var(--accent-rose)';
  const scoreLabel = score.percentage >= 90 ? 'Excellent! 🌟' : score.percentage >= 80 ? 'Great Job! 🎉' : score.percentage >= 60 ? 'Good Effort! 👍' : score.percentage >= 40 ? 'Keep Practicing 💪' : 'Needs Improvement 📚';

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="card" style={{ marginBottom: '1.5rem', textAlign: 'center', padding: '2.5rem' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '4rem', fontWeight: 800, color: scoreColor, lineHeight: 1 }}>{score.percentage}%</div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, marginTop: '0.5rem' }}>{scoreLabel}</div>
        <div style={{ color: 'var(--text-secondary)', marginTop: '0.25rem', fontSize: '0.875rem' }}>
          {quiz?.title} • Attempt #{result.attemptNumber}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginTop: '1rem', flexWrap: 'wrap' }}>
          <span style={{ padding: '0.35rem 1rem', background: score.passed ? 'rgba(16,185,129,0.15)' : 'rgba(244,63,94,0.15)', border: `1px solid ${score.passed ? 'rgba(16,185,129,0.3)' : 'rgba(244,63,94,0.3)'}`, borderRadius: 100, fontSize: '0.8rem', fontWeight: 700, color: score.passed ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
            {score.passed ? '✓ PASSED' : '✗ FAILED'}
          </span>
          <span style={{ padding: '0.35rem 1rem', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 100, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <Clock size={12} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} />{formatTime(timeStats?.totalTime)}
          </span>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        {/* Stats */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 700, marginBottom: '1.25rem' }}>Score Breakdown</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <ResponsiveContainer width={120} height={120}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={35} outerRadius={55} paddingAngle={3} dataKey="value">
                  <Cell fill="#10b981" />
                  <Cell fill="#f43f5e" />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex: 1 }}>
              {[
                { label: 'Correct', value: correct, color: 'var(--accent-emerald)' },
                { label: 'Incorrect', value: incorrect, color: 'var(--accent-rose)' },
                { label: 'Points', value: `${score.raw}/${score.total}`, color: 'var(--accent-secondary)' },
              ].map(s => (
                <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: s.color, display: 'inline-block' }} />
                    {s.label}
                  </span>
                  <span style={{ fontWeight: 700, color: s.color }}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* AI Analysis Button / Result */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={16} style={{ color: 'var(--accent-secondary)' }} /> AI Analysis
          </h3>
          {aiAnalysis ? (
            <div>
              <div style={{ padding: '0.75rem', background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)', borderRadius: 10, marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--accent-secondary)', fontWeight: 700, marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Performance Level</div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem', textTransform: 'capitalize' }}>{aiAnalysis.performanceLevel}</div>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.6 }}>{aiAnalysis.overallFeedback}</p>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '1rem' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.25rem' }}>Get personalized AI feedback on your performance, strengths, and study recommendations.</p>
              <button className="btn btn-primary" onClick={runAiAnalysis} disabled={analyzing} style={{ width: '100%', justifyContent: 'center' }}>
                {analyzing ? <><div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> Analyzing...</> : <><Brain size={16} /> Get AI Analysis</>}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* AI Recommendations */}
      {aiAnalysis && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 700, marginBottom: '1.25rem' }}>AI Insights & Recommendations</h3>
          <div className="grid-2">
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--accent-emerald)', fontWeight: 700, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>✓ Strengths</div>
              {aiAnalysis.strengths?.map((s, i) => (
                <div key={i} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <span style={{ color: 'var(--accent-emerald)', flexShrink: 0 }}>•</span> {s}
                </div>
              ))}
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--accent-rose)', fontWeight: 700, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>✗ Areas to Improve</div>
              {aiAnalysis.weaknesses?.map((w, i) => (
                <div key={i} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <span style={{ color: 'var(--accent-rose)', flexShrink: 0 }}>•</span> {w}
                </div>
              ))}
            </div>
          </div>
          {aiAnalysis.recommendations && (
            <div style={{ marginTop: '1.25rem' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--accent-amber)', fontWeight: 700, marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>📚 Study Recommendations</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '0.5rem' }}>
                {aiAnalysis.recommendations?.map((r, i) => (
                  <div key={i} style={{ padding: '0.625rem 0.875rem', background: 'var(--bg-secondary)', borderRadius: 8, fontSize: '0.83rem', color: 'var(--text-secondary)', borderLeft: '3px solid var(--accent-amber)' }}>
                    {r}
                  </div>
                ))}
              </div>
            </div>
          )}
          {aiAnalysis.motivationalMessage && (
            <div style={{ marginTop: '1.25rem', padding: '1rem', background: 'linear-gradient(135deg, rgba(124,58,237,0.1), rgba(6,182,212,0.1))', border: '1px solid rgba(124,58,237,0.2)', borderRadius: 10, fontSize: '0.9rem', fontStyle: 'italic', color: 'var(--text-secondary)', textAlign: 'center' }}>
              💬 {aiAnalysis.motivationalMessage}
            </div>
          )}
        </div>
      )}

      {/* Answers Review */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 700, marginBottom: '1.25rem' }}>Answer Review</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {answers?.map((a, i) => (
            <div key={i} style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 10, borderLeft: `3px solid ${a.isCorrect ? 'var(--accent-emerald)' : 'var(--accent-rose)'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                  {a.isCorrect ? <CheckCircle size={16} style={{ color: 'var(--accent-emerald)', flexShrink: 0, marginTop: 2 }} /> : <XCircle size={16} style={{ color: 'var(--accent-rose)', flexShrink: 0, marginTop: 2 }} />}
                  <span style={{ fontWeight: 600, fontSize: '0.875rem', lineHeight: 1.4 }}>Q{i + 1}: {a.questionText}</span>
                </div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', flexShrink: 0 }}>{a.pointsEarned}/{a.pointsPossible} pts</span>
              </div>
              <div style={{ paddingLeft: '1.5rem', fontSize: '0.82rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                <span style={{ color: 'var(--text-muted)' }}>Your answer: <span style={{ color: a.isCorrect ? 'var(--accent-emerald)' : 'var(--accent-rose)', fontWeight: 600 }}>{a.userAnswer || '(not answered)'}</span></span>
                {!a.isCorrect && a.correctAnswer && (
                  <span style={{ color: 'var(--text-muted)' }}>Correct: <span style={{ color: 'var(--accent-emerald)', fontWeight: 600 }}>{a.correctAnswer}</span></span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Tutor Chat */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <MessageSquare size={16} style={{ color: 'var(--accent-cyan)' }} /> Ask AI Tutor
        </h3>
        <div style={{ minHeight: 100, maxHeight: 300, overflowY: 'auto', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {chatHistory.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1.5rem', fontSize: '0.875rem' }}>
              Ask the AI tutor anything about this quiz or the topics covered!
            </div>
          ) : chatHistory.map((msg, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
              <div style={{ maxWidth: '80%', padding: '0.6rem 0.9rem', borderRadius: 12, background: msg.role === 'user' ? 'var(--accent-primary)' : 'var(--bg-secondary)', border: msg.role !== 'user' ? '1px solid var(--border)' : 'none', fontSize: '0.875rem', lineHeight: 1.5 }}>
                {msg.content}
              </div>
            </div>
          ))}
          {chatLoading && (
            <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', padding: '0.5rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              <div className="spinner" style={{ width: 12, height: 12, borderWidth: 2 }} /> AI is thinking...
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input type="text" className="form-input" placeholder="Ask about any topic from this quiz..." value={chatMsg}
            onChange={e => setChatMsg(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendChatMessage()} />
          <button className="btn btn-primary" onClick={sendChatMessage} disabled={chatLoading || !chatMsg.trim()}>
            <Send size={16} />
          </button>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link to={`/quizzes/${result.quiz?._id}`} className="btn btn-secondary">View Quiz</Link>
        <Link to={`/quizzes/${result.quiz?._id}/take`} className="btn btn-primary">Retake Quiz</Link>
        <Link to="/quizzes" className="btn btn-secondary">Browse Quizzes</Link>
      </div>
    </div>
  );
}
