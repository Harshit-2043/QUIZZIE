import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Sparkles, Zap, Brain, BookOpen, Plus, Trash2 } from 'lucide-react';

export default function AIGenerateQuiz() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    subject: '',
    topic: '',
    difficulty: 'mixed',
    questionCount: 10,
    questionTypes: ['multiple-choice'],
    gradeLevel: '',
    additionalInstructions: ''
  });
  const [generating, setGenerating] = useState(false);
  const [step, setStep] = useState('form'); // form | preview
  const [generatedQuiz, setGeneratedQuiz] = useState(null);
  const [publishLoading, setPublishLoading] = useState(false);

  const toggleType = (type) => {
    setForm(f => ({
      ...f,
      questionTypes: f.questionTypes.includes(type)
        ? f.questionTypes.filter(t => t !== type)
        : [...f.questionTypes, type]
    }));
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!form.subject || !form.topic) return toast.error('Subject and topic are required');
    if (form.questionTypes.length === 0) return toast.error('Select at least one question type');
    setGenerating(true);
    try {
      const { data } = await api.post('/ai/generate-quiz', form);
      setGeneratedQuiz(data.quiz);
      setStep('preview');
      toast.success('Quiz generated! Review and publish.');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Generation failed. Check your settings.');
    } finally {
      setGenerating(false);
    }
  };

  const handlePublish = async () => {
    setPublishLoading(true);
    try {
      await api.put(`/quizzes/${generatedQuiz._id}`, { status: 'published' });
      toast.success('Quiz published!');
      navigate(`/quizzes/${generatedQuiz._id}`);
    } catch {
      toast.error('Failed to publish');
    } finally {
      setPublishLoading(false);
    }
  };

  const handleDiscard = async () => {
    if (window.confirm('Discard this quiz?')) {
      try {
        await api.delete(`/quizzes/${generatedQuiz._id}`);
        setGeneratedQuiz(null);
        setStep('form');
      } catch { setStep('form'); }
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: 800, margin: '0 auto' }}>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <div style={{ width: 44, height: 44, background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Sparkles size={22} />
          </div>
          <h1 className="page-title" style={{ margin: 0 }}>AI Quiz Generator</h1>
        </div>
        <p className="page-subtitle">Let Claude AI create a complete quiz on any topic in seconds</p>
      </div>

      {step === 'form' && (
        <div className="card">
          <form onSubmit={handleGenerate}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Subject *</label>
                <input type="text" className="form-input" placeholder="e.g. Mathematics, History, Biology" value={form.subject}
                  onChange={e => setForm({ ...form, subject: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Topic *</label>
                <input type="text" className="form-input" placeholder="e.g. Quadratic Equations, World War II" value={form.topic}
                  onChange={e => setForm({ ...form, topic: e.target.value })} required />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Difficulty</label>
                <select className="form-select" value={form.difficulty} onChange={e => setForm({ ...form, difficulty: e.target.value })}>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                  <option value="mixed">Mixed</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Number of Questions</label>
                <select className="form-select" value={form.questionCount} onChange={e => setForm({ ...form, questionCount: +e.target.value })}>
                  {[5, 10, 15, 20].map(n => <option key={n} value={n}>{n} questions</option>)}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Question Types</label>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                {[
                  { id: 'multiple-choice', label: '🔘 Multiple Choice' },
                  { id: 'true-false', label: '✓ True / False' },
                  { id: 'short-answer', label: '✏️ Short Answer' },
                  { id: 'essay', label: '📝 Essay' }
                ].map(type => (
                  <button key={type.id} type="button"
                    onClick={() => toggleType(type.id)}
                    style={{
                      padding: '0.5rem 1rem',
                      background: form.questionTypes.includes(type.id) ? 'rgba(124,58,237,0.15)' : 'var(--bg-secondary)',
                      border: `2px solid ${form.questionTypes.includes(type.id) ? 'var(--accent-primary)' : 'var(--border)'}`,
                      borderRadius: 10,
                      color: form.questionTypes.includes(type.id) ? 'var(--accent-secondary)' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      fontFamily: 'var(--font-body)',
                      fontSize: '0.85rem',
                      fontWeight: 500,
                      transition: 'all 0.2s'
                    }}>
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Grade / Level (optional)</label>
                <input type="text" className="form-input" placeholder="e.g. Grade 10, College, Beginner" value={form.gradeLevel}
                  onChange={e => setForm({ ...form, gradeLevel: e.target.value })} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Additional Instructions (optional)</label>
              <textarea className="form-textarea" placeholder="e.g. Focus on real-world applications, include diagrams descriptions, avoid trivial facts..."
                value={form.additionalInstructions}
                onChange={e => setForm({ ...form, additionalInstructions: e.target.value })}
                style={{ minHeight: 80 }} />
            </div>

            <div style={{ padding: '1rem', background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)', borderRadius: 10, marginBottom: '1.25rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--accent-secondary)' }}>🧠 How it works:</strong> Claude AI will analyze your requirements and generate a complete, pedagogically sound quiz with questions, options, explanations, and difficulty ratings.
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }} disabled={generating}>
              {generating ? (
                <><div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Generating with AI... (this may take 15-30s)</>
              ) : (
                <><Sparkles size={18} /> Generate Quiz with AI</>
              )}
            </button>
          </form>
        </div>
      )}

      {step === 'preview' && generatedQuiz && (
        <div>
          <div className="card" style={{ marginBottom: '1.25rem', padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 800 }}>{generatedQuiz.title}</h2>
              <span className="ai-badge"><Sparkles size={11} /> AI Generated</span>
            </div>
            {generatedQuiz.description && <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.9rem' }}>{generatedQuiz.description}</p>}
            <div style={{ display: 'flex', gap: '1.25rem', fontSize: '0.85rem', color: 'var(--text-secondary)', flexWrap: 'wrap' }}>
              <span>📚 {generatedQuiz.subject}</span>
              <span>🔖 {generatedQuiz.topic}</span>
              <span>❓ {generatedQuiz.questions?.length} questions</span>
              <span className={`badge badge-${generatedQuiz.difficulty}`}>{generatedQuiz.difficulty}</span>
            </div>
          </div>

          <div className="card" style={{ marginBottom: '1.25rem' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 700, marginBottom: '1rem' }}>Preview Questions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: 450, overflowY: 'auto' }}>
              {generatedQuiz.questions?.map((q, i) => (
                <div key={i} style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Q{i + 1}: {q.questionText}</span>
                    <span className={`badge badge-${q.difficulty}`}>{q.difficulty}</span>
                  </div>
                  {q.options?.length > 0 && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.35rem', marginTop: '0.5rem' }}>
                      {q.options.map((opt, j) => (
                        <div key={j} style={{ fontSize: '0.8rem', padding: '0.3rem 0.6rem', background: opt.isCorrect ? 'rgba(16,185,129,0.15)' : 'var(--bg-hover)', borderRadius: 6, color: opt.isCorrect ? 'var(--accent-emerald)' : 'var(--text-muted)', border: opt.isCorrect ? '1px solid rgba(16,185,129,0.3)' : '1px solid transparent' }}>
                          {opt.isCorrect ? '✓ ' : ''}{opt.text}
                        </div>
                      ))}
                    </div>
                  )}
                  {q.explanation && <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.5rem', fontStyle: 'italic' }}>💡 {q.explanation}</p>}
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn btn-danger" onClick={handleDiscard}><Trash2 size={16} /> Discard</button>
            <button className="btn btn-secondary" onClick={() => { setStep('form'); setGeneratedQuiz(null); }}><Plus size={16} /> Generate New</button>
            <button className="btn btn-primary btn-lg" style={{ flex: 1, justifyContent: 'center' }} onClick={handlePublish} disabled={publishLoading}>
              {publishLoading ? <><div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Publishing...</> : <><Zap size={16} /> Publish Quiz</>}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
