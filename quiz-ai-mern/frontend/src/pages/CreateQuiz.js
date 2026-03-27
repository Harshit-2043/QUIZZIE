import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, Save, ChevronDown, ChevronUp } from 'lucide-react';

const emptyQuestion = () => ({
  id: Date.now() + Math.random(),
  questionText: '',
  questionType: 'multiple-choice',
  difficulty: 'medium',
  points: 10,
  timeLimit: 60,
  explanation: '',
  options: [
    { text: '', isCorrect: true },
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
    { text: '', isCorrect: false }
  ],
  correctAnswer: ''
});

export default function CreateQuiz() {
  const navigate = useNavigate();
  const [meta, setMeta] = useState({
    title: '', description: '', subject: '', topic: '',
    difficulty: 'mixed', isPublic: true,
    settings: { timeLimit: 0, passingScore: 60, shuffleQuestions: false, shuffleOptions: false, showResults: true, allowRetake: true, maxAttempts: 3 }
  });
  const [questions, setQuestions] = useState([emptyQuestion()]);
  const [expanded, setExpanded] = useState({ 0: true });
  const [saving, setSaving] = useState(false);

  const updateQuestion = (index, field, value) => {
    setQuestions(qs => qs.map((q, i) => i === index ? { ...q, [field]: value } : q));
  };

  const updateOption = (qIndex, oIndex, field, value) => {
    setQuestions(qs => qs.map((q, i) => i !== qIndex ? q : {
      ...q,
      options: q.options.map((o, j) => j !== oIndex ? o :
        field === 'isCorrect' ? { ...o, isCorrect: true } : { ...o, [field]: value }
      ).map((o, j) => field === 'isCorrect' && j !== oIndex ? { ...o, isCorrect: false } : o)
    }));
  };

  const addOption = (qIndex) => {
    setQuestions(qs => qs.map((q, i) => i !== qIndex ? q : { ...q, options: [...q.options, { text: '', isCorrect: false }] }));
  };

  const removeOption = (qIndex, oIndex) => {
    setQuestions(qs => qs.map((q, i) => i !== qIndex ? q : { ...q, options: q.options.filter((_, j) => j !== oIndex) }));
  };

  const addQuestion = () => {
    const newQ = emptyQuestion();
    setQuestions(qs => [...qs, newQ]);
    setExpanded(e => ({ ...e, [questions.length]: true }));
  };

  const removeQuestion = (index) => {
    if (questions.length === 1) return toast.error('Must have at least one question');
    setQuestions(qs => qs.filter((_, i) => i !== index));
  };

  const handleSubmit = async (status = 'published') => {
    if (!meta.title || !meta.subject) return toast.error('Title and subject are required');
    const invalid = questions.some(q => !q.questionText);
    if (invalid) return toast.error('All questions must have text');
    setSaving(true);
    try {
      const payload = {
        ...meta,
        status,
        questions: questions.map(({ id, ...q }) => ({
          ...q,
          options: q.questionType === 'short-answer' || q.questionType === 'essay' ? [] : q.options
        }))
      };
      const { data } = await api.post('/quizzes', payload);
      toast.success(status === 'published' ? 'Quiz published!' : 'Draft saved!');
      navigate(`/quizzes/${data.quiz._id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: 900, margin: '0 auto' }}>
      <div className="page-header">
        <h1 className="page-title">Create Quiz</h1>
        <p className="page-subtitle">Build a quiz manually with full control over every question</p>
      </div>

      {/* Meta */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 700, marginBottom: '1.25rem' }}>Quiz Info</h3>
        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input type="text" className="form-input" placeholder="Quiz title" value={meta.title}
              onChange={e => setMeta({ ...meta, title: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Subject *</label>
            <input type="text" className="form-input" placeholder="e.g. Mathematics" value={meta.subject}
              onChange={e => setMeta({ ...meta, subject: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Topic</label>
            <input type="text" className="form-input" placeholder="e.g. Algebra" value={meta.topic}
              onChange={e => setMeta({ ...meta, topic: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Difficulty</label>
            <select className="form-select" value={meta.difficulty} onChange={e => setMeta({ ...meta, difficulty: e.target.value })}>
              {['easy','medium','hard','mixed'].map(d => <option key={d} value={d}>{d.charAt(0).toUpperCase()+d.slice(1)}</option>)}
            </select>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea className="form-textarea" placeholder="Brief description of this quiz" value={meta.description}
            onChange={e => setMeta({ ...meta, description: e.target.value })} style={{ minHeight: 70 }} />
        </div>
        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
          {[
            { key: 'shuffleQuestions', label: 'Shuffle Questions' },
            { key: 'shuffleOptions', label: 'Shuffle Options' },
            { key: 'showResults', label: 'Show Results' },
            { key: 'allowRetake', label: 'Allow Retake' },
          ].map(({ key, label }) => (
            <label key={key} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={meta.settings[key]} onChange={e => setMeta(m => ({ ...m, settings: { ...m.settings, [key]: e.target.checked } }))}
                style={{ accentColor: 'var(--accent-primary)', width: 15, height: 15 }} />
              {label}
            </label>
          ))}
        </div>
      </div>

      {/* Questions */}
      {questions.map((q, qi) => (
        <div key={q.id} className="card" style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', marginBottom: expanded[qi] ? '1.25rem' : 0 }}
            onClick={() => setExpanded(e => ({ ...e, [qi]: !e[qi] }))}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ width: 28, height: 28, background: 'var(--accent-primary)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 800, flexShrink: 0 }}>{qi + 1}</span>
              <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{q.questionText || `Question ${qi + 1}`}</span>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <button type="button" className="btn btn-danger btn-sm" onClick={(e) => { e.stopPropagation(); removeQuestion(qi); }}><Trash2 size={14} /></button>
              {expanded[qi] ? <ChevronUp size={16} style={{ color: 'var(--text-muted)' }} /> : <ChevronDown size={16} style={{ color: 'var(--text-muted)' }} />}
            </div>
          </div>

          {expanded[qi] && (
            <div>
              <div className="form-group">
                <label className="form-label">Question Text *</label>
                <textarea className="form-textarea" placeholder="Enter your question..." value={q.questionText}
                  onChange={e => updateQuestion(qi, 'questionText', e.target.value)} style={{ minHeight: 70 }} />
              </div>
              <div className="grid-2" style={{ marginBottom: '1rem' }}>
                <div>
                  <label className="form-label">Type</label>
                  <select className="form-select" value={q.questionType} onChange={e => updateQuestion(qi, 'questionType', e.target.value)}>
                    <option value="multiple-choice">Multiple Choice</option>
                    <option value="true-false">True / False</option>
                    <option value="short-answer">Short Answer</option>
                    <option value="essay">Essay</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">Difficulty</label>
                  <select className="form-select" value={q.difficulty} onChange={e => updateQuestion(qi, 'difficulty', e.target.value)}>
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
              </div>

              {(q.questionType === 'multiple-choice') && (
                <div>
                  <label className="form-label">Options (mark correct)</label>
                  {q.options.map((opt, oi) => (
                    <div key={oi} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem', alignItems: 'center' }}>
                      <input type="radio" checked={opt.isCorrect} onChange={() => updateOption(qi, oi, 'isCorrect', true)}
                        style={{ accentColor: 'var(--accent-primary)', flexShrink: 0 }} />
                      <input type="text" className="form-input" placeholder={`Option ${String.fromCharCode(65 + oi)}`} value={opt.text}
                        onChange={e => updateOption(qi, oi, 'text', e.target.value)} />
                      {q.options.length > 2 && (
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => removeOption(qi, oi)}><Trash2 size={12} /></button>
                      )}
                    </div>
                  ))}
                  {q.options.length < 6 && (
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => addOption(qi)} style={{ marginTop: '0.25rem' }}>
                      <Plus size={12} /> Add Option
                    </button>
                  )}
                </div>
              )}

              {q.questionType === 'true-false' && (
                <div>
                  <label className="form-label">Correct Answer</label>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    {['True', 'False'].map(val => (
                      <label key={val} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}>
                        <input type="radio" checked={q.correctAnswer === val} onChange={() => updateQuestion(qi, 'correctAnswer', val)}
                          style={{ accentColor: 'var(--accent-primary)' }} />
                        {val}
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {q.questionType === 'short-answer' && (
                <div className="form-group">
                  <label className="form-label">Expected Answer</label>
                  <input type="text" className="form-input" placeholder="Correct answer" value={q.correctAnswer}
                    onChange={e => updateQuestion(qi, 'correctAnswer', e.target.value)} />
                </div>
              )}

              <div className="form-group" style={{ marginTop: '0.75rem' }}>
                <label className="form-label">Explanation (optional)</label>
                <input type="text" className="form-input" placeholder="Why is this the correct answer?" value={q.explanation}
                  onChange={e => updateQuestion(qi, 'explanation', e.target.value)} />
              </div>
            </div>
          )}
        </div>
      ))}

      <button type="button" className="btn btn-secondary" onClick={addQuestion} style={{ width: '100%', justifyContent: 'center', marginBottom: '1.5rem', borderStyle: 'dashed' }}>
        <Plus size={18} /> Add Question
      </button>

      <div style={{ display: 'flex', gap: '1rem' }}>
        <button className="btn btn-secondary btn-lg" onClick={() => handleSubmit('draft')} disabled={saving}>Save Draft</button>
        <button className="btn btn-primary btn-lg" style={{ flex: 1, justifyContent: 'center' }} onClick={() => handleSubmit('published')} disabled={saving}>
          {saving ? <><div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Saving...</> : <><Save size={16} /> Publish Quiz ({questions.length} Q)</>}
        </button>
      </div>
    </div>
  );
}
