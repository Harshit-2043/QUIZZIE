import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, BrainCircuit, Trophy, BarChart3, CheckCircle, ArrowRight, Zap } from 'lucide-react';

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', overflow: 'hidden' }}>
      {/* Nav */}
      <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.5rem 4rem', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: 40, height: 40, background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>🧠</div>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 800 }}>Quiz<span style={{ color: 'var(--accent-secondary)' }}>AI</span></span>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <Link to="/login" className="btn btn-ghost">Sign In</Link>
          <Link to="/register" className="btn btn-primary">Get Started <ArrowRight size={16} /></Link>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ textAlign: 'center', padding: '6rem 2rem 4rem', position: 'relative' }}>
        <div style={{ position: 'absolute', top: '20%', left: '15%', width: 300, height: 300, background: 'radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: '30%', right: '15%', width: 250, height: 250, background: 'radial-gradient(circle, rgba(6,182,212,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 1rem', background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.3)', borderRadius: 100, fontSize: '0.8rem', color: 'var(--accent-secondary)', marginBottom: '2rem' }}>
          <Sparkles size={14} /> Powered by Claude AI
        </div>

        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', fontWeight: 800, lineHeight: 1.1, marginBottom: '1.5rem', maxWidth: 800, margin: '0 auto 1.5rem' }}>
          The Smartest Way to<br />
          <span style={{ background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary), var(--accent-cyan))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Learn & Evaluate</span>
        </h1>

        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: 600, margin: '0 auto 3rem', lineHeight: 1.7 }}>
          AI-generated quizzes, intelligent evaluation, personalized feedback, and real-time analytics — all in one platform built for modern learners.
        </p>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/register" className="btn btn-primary btn-lg">
            Start Learning Free <ArrowRight size={18} />
          </Link>
          <Link to="/login" className="btn btn-secondary btn-lg">
            Sign In
          </Link>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '4rem 4rem', maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800, marginBottom: '0.75rem' }}>Everything You Need</h2>
          <p style={{ color: 'var(--text-secondary)' }}>A complete ecosystem for quiz creation and intelligent evaluation</p>
        </div>

        <div className="grid-4" style={{ gap: '1.5rem' }}>
          {[
            { icon: <Sparkles size={24} />, color: 'var(--accent-secondary)', title: 'AI Quiz Generation', desc: 'Generate complete quizzes instantly on any topic with Claude AI.' },
            { icon: <BrainCircuit size={24} />, color: 'var(--accent-cyan)', title: 'Smart Evaluation', desc: 'AI evaluates subjective answers with detailed, constructive feedback.' },
            { icon: <BarChart3 size={24} />, color: 'var(--accent-emerald)', title: 'Deep Analytics', desc: 'Track progress, identify weaknesses, and get personalized study plans.' },
            { icon: <Trophy size={24} />, color: 'var(--accent-amber)', title: 'Leaderboards', desc: 'Compete globally, earn achievements, and track your ranking.' },
          ].map((f, i) => (
            <div key={i} className="card" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
              <div style={{ width: 56, height: 56, background: `${f.color}20`, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', color: f.color }}>
                {f.icon}
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>{f.title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section style={{ padding: '3rem 4rem', background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '2rem', textAlign: 'center' }}>
          {[['10K+', 'Quizzes Created'], ['50K+', 'Students'], ['98%', 'Satisfaction'], ['< 2s', 'AI Response']].map(([stat, label], i) => (
            <div key={i}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', fontWeight: 800, background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{stat}</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ textAlign: 'center', padding: '6rem 2rem' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', fontWeight: 800, marginBottom: '1rem' }}>Ready to Get Smarter?</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Join thousands of students and teachers using QuizAI every day.</p>
        <Link to="/register" className="btn btn-primary btn-lg">
          <Zap size={18} /> Create Free Account
        </Link>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '2rem 4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
        <div>© 2025 QuizAI — AI-Powered Learning Platform</div>
        <div style={{ display: 'flex', gap: '2rem' }}>
          <span>Built with MERN + Claude AI</span>
        </div>
      </footer>
    </div>
  );
}
