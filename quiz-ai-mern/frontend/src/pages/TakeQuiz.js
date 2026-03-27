import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Clock, ChevronLeft, ChevronRight, CheckSquare, Send, AlertCircle } from 'lucide-react';

export default function TakeQuiz() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [resultId, setResultId] = useState(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const [questionTimes, setQuestionTimes] = useState({});
  const [questionStart, setQuestionStart] = useState(Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [startTime] = useState(Date.now());

  const timerRef = useRef(null);

  useEffect(() => {
    initQuiz();
    return () => clearInterval(timerRef.current);
  }, [id]);

  const initQuiz = async () => {
    try {
      const [quizRes, startRes] = await Promise.all([
        api.get(`/quizzes/${id}`),
        api.post('/results/start', { quizId: id })
      ]);
      setQuiz(quizRes.data.quiz);
      setResultId(startRes.data.resultId);

      if (quizRes.data.quiz.settings?.timeLimit > 0) {
        const totalSecs = quizRes.data.quiz.settings.timeLimit * 60;
        setTimeLeft(totalSecs);
        timerRef.current = setInterval(() => {
          setTimeLeft(t => {
            if (t <= 1) { clearInterval(timerRef.current); handleSubmit(true); return 0; }
            return t - 1;
          });
        }, 1000);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not start quiz');
      navigate('/quizzes');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (questionId, answer) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const goNext = () => {
    const qId = quiz.questions[currentQ]._id;
    const timeTaken = Math.round((Date.now() - questionStart) / 1000);
    setQuestionTimes(prev => ({ ...prev, [qId]: (prev[qId] || 0) + timeTaken }));
    setQuestionStart(Date.now());
    setCurrentQ(c => Math.min(c + 1, quiz.questions.length - 1));
  };

  const goPrev = () => {
    const qId = quiz.questions[currentQ]._id;
    const timeTaken = Math.round((Date.now() - questionStart) / 1000);
    setQuestionTimes(prev => ({ ...prev, [qId]: (prev[qId] || 0) + timeTaken }));
    setQuestionStart(Date.now());
    setCurrentQ(c => Math.max(c - 1, 0));
  };

  const handleSubmit = async (timedOut = false) => {
    if (!timedOut) {
      const unanswered = quiz.questions.filter(q => !answers[q._id]).length;
      if (unanswered > 0) {
        const confirm = window.confirm(`You have ${unanswered} unanswered question(s). Submit anyway?`);
        if (!confirm) return;
      }
    }

    setSubmitting(true);
    clearInterval(timerRef.current);

    try {
      const totalTime = Math.round((Date.now() - startTime) / 1000);
      const formattedAnswers = quiz.questions.map(q => ({
        questionId: q._id,
        userAnswer: answers[q._id] || null,
        timeTaken: questionTimes[q._id] || 0
      }));

      const { data } = await api.post('/results/submit', {
        resultId,
        answers: formattedAnswers,
        timeTaken: totalTime
      });

      toast.success('Quiz submitted!');
      navigate(`/results/${data.result.id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Submission failed');
      setSubmitting(false);
    }
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><div className="spinner" /></div>;
  if (!quiz) return null;

  const question = quiz.questions[currentQ];
  const progress = ((currentQ + 1) / quiz.questions.length) * 100;
  const answeredCount = Object.keys(answers).length;
  const isTimeLow = timeLeft !== null && timeLeft < 60;

  return (
    <div className="animate-fade-in" style={{ maxWidth: 800, margin: '0 auto' }}>
      {/* Header */}
      <div className="card" style={{ marginBottom: '1.25rem', padding: '1rem 1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700 }}>{quiz.title}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Question {currentQ + 1} of {quiz.questions.length} • {answeredCount} answered</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            {timeLeft !== null && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontFamily: 'var(--font-mono)', fontSize: '1.1rem', fontWeight: 700, color: isTimeLow ? 'var(--accent-rose)' : 'var(--accent-emerald)', padding: '0.4rem 0.75rem', background: isTimeLow ? 'rgba(244,63,94,0.1)' : 'rgba(16,185,129,0.1)', borderRadius: 8, animation: isTimeLow ? 'pulse 1s infinite' : 'none' }}>
                <Clock size={16} /> {formatTime(timeLeft)}
              </div>
            )}
          </div>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Question */}
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <span className={`badge badge-${question.difficulty}`}>{question.difficulty}</span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{question.points} pts</span>
        </div>

        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontWeight: 700, lineHeight: 1.5, marginBottom: '1.5rem' }}>
          {question.questionText}
        </h2>

        {/* Multiple Choice / True-False */}
        {(question.questionType === 'multiple-choice' || question.questionType === 'true-false') && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {question.options?.map((opt, i) => {
              const isSelected = answers[question._id] === opt.text;
              return (
                <button key={i} onClick={() => handleAnswer(question._id, opt.text)}
                  style={{
                    padding: '0.875rem 1.25rem',
                    background: isSelected ? 'rgba(124,58,237,0.15)' : 'var(--bg-secondary)',
                    border: `2px solid ${isSelected ? 'var(--accent-primary)' : 'var(--border)'}`,
                    borderRadius: 10,
                    color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontFamily: 'var(--font-body)',
                    fontSize: '0.9rem',
                    transition: 'all 0.15s',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem'
                  }}>
                  <span style={{ width: 28, height: 28, borderRadius: '50%', background: isSelected ? 'var(--accent-primary)' : 'var(--bg-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, flexShrink: 0, color: isSelected ? 'white' : 'var(--text-muted)' }}>
                    {String.fromCharCode(65 + i)}
                  </span>
                  {opt.text}
                </button>
              );
            })}
          </div>
        )}

        {/* Short Answer */}
        {question.questionType === 'short-answer' && (
          <textarea
            className="form-textarea"
            placeholder="Type your answer here..."
            value={answers[question._id] || ''}
            onChange={e => handleAnswer(question._id, e.target.value)}
            style={{ minHeight: 120 }}
          />
        )}

        {/* Essay */}
        {question.questionType === 'essay' && (
          <textarea
            className="form-textarea"
            placeholder="Write your detailed response here..."
            value={answers[question._id] || ''}
            onChange={e => handleAnswer(question._id, e.target.value)}
            style={{ minHeight: 200 }}
          />
        )}
      </div>

      {/* Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button className="btn btn-secondary" onClick={goPrev} disabled={currentQ === 0}>
          <ChevronLeft size={16} /> Previous
        </button>

        {/* Question dots */}
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', justifyContent: 'center', maxWidth: 400 }}>
          {quiz.questions.map((q, i) => (
            <button key={i} onClick={() => setCurrentQ(i)}
              style={{
                width: 28, height: 28,
                borderRadius: '50%',
                border: 'none',
                background: i === currentQ ? 'var(--accent-primary)' : answers[q._id] ? 'var(--accent-emerald)' : 'var(--bg-hover)',
                cursor: 'pointer',
                fontSize: '0.7rem',
                fontWeight: 700,
                color: (i === currentQ || answers[q._id]) ? 'white' : 'var(--text-muted)',
                transition: 'all 0.15s'
              }}>
              {i + 1}
            </button>
          ))}
        </div>

        {currentQ < quiz.questions.length - 1 ? (
          <button className="btn btn-primary" onClick={goNext}>
            Next <ChevronRight size={16} />
          </button>
        ) : (
          <button className="btn btn-primary" onClick={() => handleSubmit(false)} disabled={submitting}
            style={{ background: 'linear-gradient(135deg, var(--accent-emerald), #059669)' }}>
            {submitting ? <><div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> Submitting...</> : <><Send size={16} /> Submit Quiz</>}
          </button>
        )}
      </div>

      {/* Warning if questions remain */}
      {currentQ === quiz.questions.length - 1 && answeredCount < quiz.questions.length && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1rem', padding: '0.75rem 1rem', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 8, color: 'var(--accent-amber)', fontSize: '0.85rem' }}>
          <AlertCircle size={16} /> {quiz.questions.length - answeredCount} question(s) left unanswered
        </div>
      )}
    </div>
  );
}
