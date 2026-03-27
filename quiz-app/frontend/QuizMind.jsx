import { useState, useEffect, useCallback } from "react";

// ── CONFIG ─────────────────────────────────────────────────────────
const API_BASE = "http://localhost:5000/api";

const api = {
  post: async (path, body, token) => {
    const res = await fetch(`${API_BASE}/${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });
    return res.json();
  },
  get: async (path, token) => {
    const res = await fetch(`${API_BASE}/${path}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.json();
  },
};

// ── STYLES ─────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600&family=DM+Mono:ital,wght@0,400;0,500;1,400&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg:        #080810;
    --surface:   #0f0f1a;
    --surface2:  #14141f;
    --surface3:  #1a1a28;
    --border:    rgba(255,255,255,0.06);
    --border2:   rgba(255,255,255,0.11);
    --border3:   rgba(255,255,255,0.18);
    --text:      #ede8ff;
    --muted:     #7b78a0;
    --muted2:    #5a576e;
    --accent:    #7f77dd;
    --accent2:   #afa9ec;
    --accent3:   #ceC9f6;
    --green:     #1d9e75;
    --green2:    #9fe1cb;
    --red:       #c0452c;
    --red2:      #f0997b;
    --amber:     #b87315;
    --amber2:    #fac775;
    --r:         12px;
    --r-sm:      8px;
    --r-lg:      18px;
  }

  html { scroll-behavior: smooth; }

  body {
    font-family: 'Sora', sans-serif;
    background: var(--bg);
    color: var(--text);
    min-height: 100vh;
    font-size: 15px;
    line-height: 1.65;
    -webkit-font-smoothing: antialiased;
  }

  /* Grid texture */
  body::before {
    content: '';
    position: fixed; inset: 0; z-index: 0;
    background-image:
      linear-gradient(rgba(127,119,221,0.025) 1px, transparent 1px),
      linear-gradient(90deg, rgba(127,119,221,0.025) 1px, transparent 1px);
    background-size: 48px 48px;
    pointer-events: none;
  }

  /* Ambient glow */
  body::after {
    content: '';
    position: fixed; top: -30vh; left: 50%; transform: translateX(-50%);
    width: 800px; height: 600px; z-index: 0;
    background: radial-gradient(ellipse, rgba(127,119,221,0.07) 0%, transparent 70%);
    pointer-events: none;
  }

  #root { position: relative; z-index: 1; min-height: 100vh; display: flex; flex-direction: column; }

  /* ── SCROLLBAR ── */
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: var(--bg); }
  ::-webkit-scrollbar-thumb { background: var(--surface3); border-radius: 3px; }

  /* ── NAV ── */
  .nav {
    display: flex; align-items: center; justify-content: space-between;
    padding: 0 2rem; height: 58px;
    border-bottom: 1px solid var(--border);
    background: rgba(8,8,16,0.88);
    backdrop-filter: blur(16px);
    position: sticky; top: 0; z-index: 100;
  }

  .logo {
    display: flex; align-items: center; gap: 9px;
    font-size: 16px; font-weight: 600; letter-spacing: -0.4px;
    color: var(--text); text-decoration: none; cursor: default;
  }

  .logo-mark {
    width: 28px; height: 28px;
    background: var(--accent);
    border-radius: 7px;
    display: flex; align-items: center; justify-content: center;
    font-size: 14px;
  }

  .nav-right { display: flex; gap: 8px; align-items: center; }

  /* ── BUTTONS ── */
  .btn {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 7px 16px;
    border: 1px solid var(--border2);
    border-radius: var(--r-sm);
    background: transparent;
    color: var(--text);
    font-family: 'Sora', sans-serif;
    font-size: 13px; font-weight: 500;
    cursor: pointer;
    transition: background 0.14s, border-color 0.14s, transform 0.1s;
    white-space: nowrap;
  }
  .btn:hover { background: var(--surface3); border-color: var(--border3); }
  .btn:active { transform: scale(0.97); }
  .btn:disabled { opacity: 0.45; cursor: not-allowed; transform: none; }

  .btn-primary {
    background: var(--accent);
    border-color: var(--accent);
    color: #fff; font-weight: 600;
  }
  .btn-primary:hover { background: #9189e8; border-color: #9189e8; }

  .btn-sm { padding: 5px 12px; font-size: 12px; }
  .btn-lg { padding: 11px 26px; font-size: 15px; }
  .btn-full { width: 100%; justify-content: center; }

  .btn-ghost {
    border-color: transparent;
    color: var(--muted);
  }
  .btn-ghost:hover { background: var(--surface2); border-color: var(--border); color: var(--text); }

  /* ── HERO ── */
  .hero {
    flex: 1;
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    text-align: center;
    padding: 5rem 1.5rem 4rem;
    max-width: 680px;
    margin: 0 auto;
    width: 100%;
  }

  .hero-eyebrow {
    display: inline-flex; align-items: center; gap: 7px;
    padding: 4px 14px;
    border: 1px solid rgba(127,119,221,0.28);
    background: rgba(127,119,221,0.07);
    border-radius: 999px;
    font-size: 12px; font-weight: 500;
    color: var(--accent2);
    margin-bottom: 2rem;
    letter-spacing: 0.3px;
  }

  .pulse-dot {
    width: 6px; height: 6px; border-radius: 50%;
    background: var(--accent);
    animation: pulse 2s ease-in-out infinite;
  }
  @keyframes pulse {
    0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(127,119,221,0.5); }
    50% { opacity: 0.7; box-shadow: 0 0 0 5px rgba(127,119,221,0); }
  }

  .hero h1 {
    font-size: clamp(2.2rem, 5.5vw, 3.6rem);
    font-weight: 600;
    letter-spacing: -1.5px;
    line-height: 1.1;
    margin-bottom: 1.3rem;
    color: var(--text);
  }

  .hero h1 span {
    background: linear-gradient(135deg, var(--accent3) 0%, var(--accent) 60%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .hero-desc {
    font-size: 16px; color: var(--muted);
    max-width: 440px; margin: 0 auto 2.5rem;
    line-height: 1.75;
  }

  .hero-ctas { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }

  .feature-row {
    display: flex; gap: 10px; margin-top: 3.5rem; flex-wrap: wrap;
    justify-content: center;
  }

  .feature-chip {
    display: flex; align-items: center; gap: 7px;
    padding: 7px 14px;
    border: 1px solid var(--border);
    background: var(--surface);
    border-radius: var(--r-sm);
    font-size: 12px; color: var(--muted);
  }
  .feature-chip svg { width: 14px; height: 14px; color: var(--accent); }

  /* ── MODAL ── */
  .overlay {
    position: fixed; inset: 0; z-index: 300;
    background: rgba(0,0,0,0.72);
    backdrop-filter: blur(6px);
    display: flex; align-items: center; justify-content: center;
    padding: 1rem;
    animation: fadeIn 0.15s ease;
  }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

  .modal {
    background: var(--surface);
    border: 1px solid var(--border2);
    border-radius: var(--r-lg);
    padding: 2rem;
    width: min(420px, 100%);
    position: relative;
    animation: slideUp 0.2s ease;
  }
  @keyframes slideUp { from { transform: translateY(12px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }

  .modal-close {
    position: absolute; top: 1rem; right: 1rem;
    background: none; border: none; color: var(--muted2);
    font-size: 22px; cursor: pointer; line-height: 1; padding: 2px 6px;
    border-radius: 6px; transition: all 0.12s;
  }
  .modal-close:hover { color: var(--text); background: var(--surface3); }

  .modal h2 { font-size: 19px; font-weight: 600; letter-spacing: -0.4px; margin-bottom: 3px; }
  .modal-sub { font-size: 13px; color: var(--muted); margin-bottom: 1.5rem; }

  .modal-divider {
    text-align: center; font-size: 12px; color: var(--muted2);
    margin: 1rem 0; position: relative;
  }
  .modal-divider::before, .modal-divider::after {
    content: ''; position: absolute; top: 50%; width: 40%;
    height: 1px; background: var(--border);
  }
  .modal-divider::before { left: 0; }
  .modal-divider::after { right: 0; }

  .modal-switch {
    text-align: center; font-size: 13px; color: var(--muted); margin-top: 1rem;
  }
  .modal-switch button {
    background: none; border: none; color: var(--accent2);
    cursor: pointer; font-family: 'Sora', sans-serif; font-size: 13px;
    padding: 0; text-decoration: underline; text-underline-offset: 2px;
  }

  /* ── FORM FIELDS ── */
  .field { margin-bottom: 14px; }
  .field label {
    display: block; font-size: 11px; font-weight: 500;
    color: var(--muted); text-transform: uppercase;
    letter-spacing: 0.6px; margin-bottom: 6px;
  }
  .field input {
    width: 100%; padding: 10px 14px;
    background: var(--surface2);
    border: 1px solid var(--border2);
    border-radius: var(--r-sm);
    color: var(--text); font-family: 'Sora', sans-serif; font-size: 14px;
    outline: none; transition: border-color 0.15s, box-shadow 0.15s;
  }
  .field input:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px rgba(127,119,221,0.15);
  }
  .field input::placeholder { color: var(--muted2); }

  .error-box {
    background: rgba(192,69,44,0.1);
    border: 1px solid rgba(192,69,44,0.25);
    border-radius: var(--r-sm);
    padding: 8px 12px;
    font-size: 12.5px; color: var(--red2);
    margin-bottom: 12px;
  }

  /* ── USER CHIP ── */
  .user-chip {
    display: flex; align-items: center; gap: 8px;
    padding: 5px 13px;
    border: 1px solid var(--border2);
    background: var(--surface);
    border-radius: 999px;
    font-size: 12.5px; color: var(--muted);
    max-width: 200px; overflow: hidden;
  }
  .user-chip span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .online-dot {
    width: 7px; height: 7px; border-radius: 50%;
    background: var(--green); flex-shrink: 0;
    box-shadow: 0 0 5px var(--green);
  }

  /* ── QUIZ PAGE ── */
  .quiz-page { flex: 1; }

  .quiz-wrap {
    max-width: 800px; margin: 0 auto;
    padding: 2.5rem 1.5rem 4rem;
  }

  .quiz-topbar {
    display: flex; align-items: center; justify-content: space-between;
    gap: 1rem; margin-bottom: 2rem; flex-wrap: wrap;
  }

  .quiz-topbar h2 {
    font-size: 20px; font-weight: 600; letter-spacing: -0.5px;
    white-space: nowrap;
  }

  .gen-bar {
    display: flex; gap: 8px; align-items: center;
    flex: 1; min-width: 0; max-width: 500px;
  }

  .topic-field {
    flex: 1; min-width: 0;
    padding: 9px 15px;
    background: var(--surface);
    border: 1px solid var(--border2);
    border-radius: var(--r-sm);
    color: var(--text); font-family: 'Sora', sans-serif; font-size: 14px;
    outline: none; transition: border-color 0.15s, box-shadow 0.15s;
  }
  .topic-field:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px rgba(127,119,221,0.12);
  }
  .topic-field::placeholder { color: var(--muted2); }

  /* Progress */
  .progress-track {
    height: 2px; background: var(--border);
    border-radius: 2px; margin-bottom: 2rem;
    overflow: hidden;
  }
  .progress-bar {
    height: 100%;
    background: linear-gradient(90deg, var(--accent), var(--accent2));
    border-radius: 2px;
    transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
  }

  /* Results */
  .results-card {
    background: var(--surface);
    border: 1px solid var(--border2);
    border-radius: var(--r-lg);
    padding: 1.75rem;
    margin-bottom: 1.5rem;
    animation: slideUp 0.25s ease;
  }

  .results-top { display: flex; align-items: center; gap: 1.5rem; flex-wrap: wrap; }

  .score-ring {
    width: 72px; height: 72px; border-radius: 50%;
    border: 3px solid; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    font-size: 19px; font-weight: 600;
    font-family: 'DM Mono', monospace;
  }

  .results-meta h3 { font-size: 18px; font-weight: 600; margin-bottom: 3px; }
  .results-meta p { font-size: 13px; color: var(--muted); }

  .pills { display: flex; gap: 7px; margin-top: 12px; flex-wrap: wrap; }

  .pill {
    padding: 3px 11px; border-radius: 999px;
    font-size: 11.5px; font-weight: 500;
    border: 1px solid;
  }
  .pill-green { border-color: var(--green); color: var(--green2); background: rgba(29,158,117,0.08); }
  .pill-red   { border-color: var(--red);   color: var(--red2);   background: rgba(192,69,44,0.08); }
  .pill-amber { border-color: var(--amber); color: var(--amber2); background: rgba(184,115,21,0.08); }

  .results-actions {
    display: flex; gap: 8px; margin-top: 1.25rem; flex-wrap: wrap;
  }

  /* Question card */
  .q-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--r);
    padding: 1.6rem;
    margin-bottom: 10px;
    transition: border-color 0.2s;
  }
  .q-card:hover { border-color: var(--border2); }
  .q-card.answered { border-color: rgba(127,119,221,0.2); }

  .q-meta {
    font-family: 'DM Mono', monospace;
    font-size: 10.5px; color: var(--accent);
    letter-spacing: 1.2px; text-transform: uppercase;
    margin-bottom: 8px;
  }

  .q-text {
    font-size: 15.5px; font-weight: 500;
    line-height: 1.55; letter-spacing: -0.1px;
    margin-bottom: 1.1rem;
  }

  .options-grid { display: flex; flex-direction: column; gap: 7px; }

  .opt {
    display: flex; align-items: center; gap: 10px;
    padding: 9px 13px;
    border: 1px solid var(--border);
    border-radius: var(--r-sm);
    cursor: pointer;
    transition: all 0.14s;
    font-size: 13.5px; text-align: left;
    background: transparent;
    color: var(--text); font-family: 'Sora', sans-serif;
    width: 100%;
  }
  .opt:hover:not(:disabled) {
    border-color: var(--accent);
    background: rgba(127,119,221,0.06);
  }
  .opt.selected {
    border-color: var(--accent);
    background: rgba(127,119,221,0.09);
  }
  .opt.correct {
    border-color: var(--green);
    background: rgba(29,158,117,0.08);
    color: var(--green2);
    cursor: default;
  }
  .opt.wrong {
    border-color: var(--red);
    background: rgba(192,69,44,0.08);
    color: var(--red2);
    cursor: default;
  }
  .opt:disabled { cursor: default; }

  .opt-letter {
    width: 22px; height: 22px; flex-shrink: 0;
    border: 1px solid var(--border2); border-radius: 5px;
    display: flex; align-items: center; justify-content: center;
    font-family: 'DM Mono', monospace; font-size: 10px; font-weight: 500;
    color: var(--muted);
    transition: all 0.14s;
  }
  .opt.selected .opt-letter { border-color: var(--accent); color: var(--accent); }
  .opt.correct .opt-letter  { border-color: var(--green);  color: var(--green); }
  .opt.wrong .opt-letter    { border-color: var(--red);    color: var(--red); }

  .opt-tick {
    margin-left: auto; flex-shrink: 0;
    font-size: 14px;
  }

  /* Bottom action bar */
  .action-bar {
    display: flex; align-items: center; justify-content: space-between;
    margin-top: 1.75rem; gap: 10px; flex-wrap: wrap;
  }

  .ai-badge {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 4px 11px;
    border: 1px solid rgba(127,119,221,0.2);
    background: rgba(127,119,221,0.07);
    border-radius: 999px;
    font-size: 11px; color: var(--accent2); font-weight: 500;
    letter-spacing: 0.3px;
  }
  .tiny-dot {
    width: 5px; height: 5px; border-radius: 50%;
    background: var(--accent);
    animation: pulse 2s ease-in-out infinite;
  }

  /* Loading */
  .loading-wrap {
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    padding: 5rem 2rem; gap: 1rem;
    color: var(--muted); font-size: 14px;
  }

  .spinner {
    width: 36px; height: 36px;
    border: 2px solid var(--border2);
    border-top-color: var(--accent);
    border-radius: 50%;
    animation: spin 0.75s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* Empty */
  .empty {
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    padding: 5rem 2rem; gap: 0.7rem;
    color: var(--muted); font-size: 14px; text-align: center;
  }

  .empty-icon {
    width: 52px; height: 52px;
    border: 1px solid var(--border2);
    border-radius: var(--r);
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 0.5rem; color: var(--accent);
  }

  .empty h3 { color: var(--text); font-size: 15px; font-weight: 500; }

  /* Responsive */
  @media (max-width: 600px) {
    .nav { padding: 0 1rem; }
    .quiz-wrap { padding: 1.5rem 1rem 3rem; }
    .hero { padding: 3.5rem 1rem 2.5rem; }
    .gen-bar { max-width: 100%; }
    .quiz-topbar { flex-direction: column; align-items: stretch; }
    .quiz-topbar h2 { font-size: 18px; }
  }
`;

// ── INJECT GLOBAL STYLES ────────────────────────────────────────────
const StyleTag = () => {
  useEffect(() => {
    const el = document.createElement("style");
    el.textContent = css;
    document.head.appendChild(el);
    return () => document.head.removeChild(el);
  }, []);
  return null;
};

// ── ICONS ───────────────────────────────────────────────────────────
const Icon = {
  Zap: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
    </svg>
  ),
  Brain: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/>
      <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/>
    </svg>
  ),
  Shield: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
  ),
  Clock: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
    </svg>
  ),
};

// ── COMPONENTS ──────────────────────────────────────────────────────

function Navbar({ user, onSignIn, onSignUp, onLogout }) {
  return (
    <nav className="nav">
      <div className="logo">
        <div className="logo-mark">⚡</div>
        QuizMind
      </div>
      <div className="nav-right">
        {user ? (
          <>
            <div className="user-chip">
              <div className="online-dot" />
              <span>{user.email}</span>
            </div>
            <button className="btn btn-sm btn-ghost" onClick={onLogout}>Sign out</button>
          </>
        ) : (
          <>
            <button className="btn btn-sm" onClick={onSignIn}>Sign in</button>
            <button className="btn btn-sm btn-primary" onClick={onSignUp}>Get started</button>
          </>
        )}
      </div>
    </nav>
  );
}

function AuthModal({ mode: initialMode, onClose, onSuccess }) {
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isLogin = mode === "login";

  const handleSubmit = async () => {
    if (!email.trim() || !password) {
      setError("Please fill in all fields.");
      return;
    }
    setError("");
    setLoading(true);

    try {
      const endpoint = isLogin ? "auth/login" : "auth/signup";
      const data = await api.post(endpoint, { email, password });

      if (data.token) {
        onSuccess({ email, token: data.token });
      } else if (!isLogin && data._id) {
        // auto-login after signup
        const loginData = await api.post("auth/login", { email, password });
        if (loginData.token) {
          onSuccess({ email, token: loginData.token });
        } else {
          setError("Account created! Please sign in.");
          setMode("login");
        }
      } else {
        const msg = typeof data === "string" ? data : data.message || "Authentication failed.";
        setError(msg);
      }
    } catch {
      setError("Cannot connect to the backend. Make sure your server is running on port 5000.");
    }

    setLoading(false);
  };

  const handleKey = (e) => { if (e.key === "Enter") handleSubmit(); };

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <button className="modal-close" onClick={onClose}>×</button>
        <h2>{isLogin ? "Welcome back" : "Create account"}</h2>
        <p className="modal-sub">
          {isLogin ? "Sign in to access your quiz dashboard." : "Join QuizMind and start testing your knowledge."}
        </p>

        {error && <div className="error-box">{error}</div>}

        <div className="field">
          <label>Email</label>
          <input
            type="email" placeholder="you@example.com"
            value={email} onChange={(e) => setEmail(e.target.value)}
            onKeyDown={handleKey} autoFocus
          />
        </div>
        <div className="field">
          <label>Password</label>
          <input
            type="password" placeholder="••••••••"
            value={password} onChange={(e) => setPassword(e.target.value)}
            onKeyDown={handleKey}
          />
        </div>

        <button
          className="btn btn-primary btn-full"
          style={{ marginTop: "4px" }}
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? "Loading…" : isLogin ? "Sign in" : "Create account"}
        </button>

        <div className="modal-switch">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button onClick={() => { setMode(isLogin ? "signup" : "login"); setError(""); }}>
            {isLogin ? "Create one" : "Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
}

function LandingPage({ onSignIn, onSignUp }) {
  return (
    <main className="hero">
      <div className="hero-eyebrow">
        <div className="pulse-dot" />
        Powered by Gemini AI
      </div>

      <h1>
        Test your knowledge.<br />
        <span>Master any topic.</span>
      </h1>

      <p className="hero-desc">
        Enter any subject, get a custom AI-generated quiz instantly.
        Submit your answers and get evaluated in real time.
      </p>

      <div className="hero-ctas">
        <button className="btn btn-primary btn-lg" onClick={onSignUp}>
          Start quizzing — it's free
        </button>
        <button className="btn btn-lg" onClick={onSignIn}>
          Sign in
        </button>
      </div>

      <div className="feature-row">
        {[
          { icon: <Icon.Zap />, label: "AI-generated in seconds" },
          { icon: <Icon.Brain />, label: "Any topic, any level" },
          { icon: <Icon.Shield />, label: "Instant evaluation" },
          { icon: <Icon.Clock />, label: "Track your progress" },
        ].map(({ icon, label }) => (
          <div key={label} className="feature-chip">
            {icon}
            {label}
          </div>
        ))}
      </div>
    </main>
  );
}

const LETTERS = ["A", "B", "C", "D", "E"];

function QuestionCard({ question, index, total, selectedIndex, onSelect, submitted }) {
  const opts = question.options || question.choices || [];
  const correctAns = question.answer || question.correctAnswer || question.correct_answer || "";

  const getOptClass = (opt, oi) => {
    if (!submitted) return selectedIndex === oi ? "opt selected" : "opt";
    const isCorrect =
      opt === correctAns ||
      oi === question.correct_index ||
      opt.toLowerCase().trim() === correctAns.toLowerCase().trim();
    if (isCorrect) return "opt correct";
    if (selectedIndex === oi) return "opt wrong";
    return "opt";
  };

  return (
    <div className={`q-card ${selectedIndex !== undefined ? "answered" : ""}`}>
      <div className="q-meta">Question {index + 1} of {total}</div>
      <div className="q-text">{question.question}</div>
      <div className="options-grid">
        {opts.map((opt, oi) => {
          const cls = getOptClass(opt, oi);
          return (
            <button
              key={oi}
              className={cls}
              onClick={() => !submitted && onSelect(oi)}
              disabled={submitted}
            >
              <div className="opt-letter">{LETTERS[oi]}</div>
              <span>{opt}</span>
              {submitted && cls.includes("correct") && (
                <span className="opt-tick">✓</span>
              )}
              {submitted && cls.includes("wrong") && (
                <span className="opt-tick">✗</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ResultsBanner({ correct, total, onReset, onRetry }) {
  const pct = Math.round((correct / total) * 100);
  const wrong = total - correct;

  const color =
    pct >= 80 ? { ring: "var(--green)", text: "var(--green2)" } :
    pct >= 50 ? { ring: "var(--amber)", text: "var(--amber2)" } :
                { ring: "var(--red)",   text: "var(--red2)" };

  const title =
    pct >= 80 ? "Excellent work!" :
    pct >= 50 ? "Good effort!" :
                "Keep learning!";

  const subtitle =
    pct >= 80 ? `You scored ${pct}% — outstanding result.` :
    pct >= 50 ? `You scored ${pct}% — you're getting there.` :
                `You scored ${pct}% — review and try again.`;

  return (
    <div className="results-card">
      <div className="results-top">
        <div
          className="score-ring"
          style={{ borderColor: color.ring, color: color.text }}
        >
          {correct}/{total}
        </div>
        <div className="results-meta">
          <h3>{title}</h3>
          <p>{subtitle}</p>
          <div className="pills">
            <span className="pill pill-green">{correct} correct</span>
            {wrong > 0 && <span className="pill pill-red">{wrong} incorrect</span>}
          </div>
        </div>
      </div>
      <div className="results-actions">
        <button className="btn btn-sm" onClick={onReset}>Reset answers</button>
        <button className="btn btn-sm btn-primary" onClick={onRetry}>New quiz</button>
      </div>
    </div>
  );
}

function QuizPage({ token }) {
  const [topic, setTopic] = useState("");
  const [quiz, setQuiz] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | loading | done | error
  const [errorMsg, setErrorMsg] = useState("");
  const [score, setScore] = useState(null);

  const progress = quiz.length > 0
    ? Math.round((Object.keys(answers).length / quiz.length) * 100)
    : 0;

  const generate = useCallback(async () => {
    if (!topic.trim()) return;
    setStatus("loading");
    setQuiz([]);
    setAnswers({});
    setSubmitted(false);
    setScore(null);
    setErrorMsg("");

    try {
      const data = await api.post("ai/generate", { topic }, token);
      if (data.quiz && Array.isArray(data.quiz) && data.quiz.length > 0) {
        setQuiz(data.quiz);
        setStatus("done");
      } else {
        setErrorMsg(data.error || "Failed to generate quiz. Try a different topic.");
        setStatus("error");
      }
    } catch {
      setErrorMsg("Cannot reach the server. Make sure your backend is running.");
      setStatus("error");
    }
  }, [topic, token]);

  const handleKeyDown = (e) => { if (e.key === "Enter") generate(); };

  const select = (qi, oi) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qi]: oi }));
  };

  const submit = () => {
    if (submitted || quiz.length === 0) return;
    setSubmitted(true);

    let correct = 0;
    quiz.forEach((q, qi) => {
      const opts = q.options || q.choices || [];
      const correctAns = q.answer || q.correctAnswer || q.correct_answer || "";
      const selectedOi = answers[qi];
      opts.forEach((opt, oi) => {
        const isCorrect =
          opt === correctAns ||
          oi === q.correct_index ||
          opt.toLowerCase().trim() === correctAns.toLowerCase().trim();
        if (isCorrect && selectedOi === oi) correct++;
      });
    });

    setScore(correct);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const reset = () => {
    setAnswers({});
    setSubmitted(false);
    setScore(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const newQuiz = () => {
    setTopic("");
    setQuiz([]);
    setAnswers({});
    setSubmitted(false);
    setScore(null);
    setStatus("idle");
  };

  const allAnswered = quiz.length > 0 && Object.keys(answers).length === quiz.length;

  return (
    <div className="quiz-page">
      <div className="quiz-wrap">
        {/* Top bar */}
        <div className="quiz-topbar">
          <h2>Generate Quiz</h2>
          <div className="gen-bar">
            <input
              className="topic-field"
              placeholder="Topic: Python, WWII, Photosynthesis…"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button
              className="btn btn-primary"
              onClick={generate}
              disabled={!topic.trim() || status === "loading"}
            >
              {status === "loading" ? "Generating…" : "Generate"}
            </button>
          </div>
        </div>

        {/* Progress track */}
        {quiz.length > 0 && (
          <div className="progress-track">
            <div
              className="progress-bar"
              style={{ width: submitted ? "100%" : `${progress}%` }}
            />
          </div>
        )}

        {/* Results */}
        {submitted && score !== null && (
          <ResultsBanner
            correct={score}
            total={quiz.length}
            onReset={reset}
            onRetry={newQuiz}
          />
        )}

        {/* Loading */}
        {status === "loading" && (
          <div className="loading-wrap">
            <div className="spinner" />
            <span>Generating quiz with Gemini AI…</span>
          </div>
        )}

        {/* Error */}
        {status === "error" && (
          <div className="empty">
            <div className="empty-icon" style={{ color: "var(--red2)" }}>!</div>
            <h3>Generation failed</h3>
            <p>{errorMsg}</p>
          </div>
        )}

        {/* Empty */}
        {status === "idle" && (
          <div className="empty">
            <div className="empty-icon">⚡</div>
            <h3>No quiz yet</h3>
            <p>Enter a topic above and hit Generate.</p>
          </div>
        )}

        {/* Questions */}
        {quiz.length > 0 && status === "done" &&
          quiz.map((q, qi) => (
            <QuestionCard
              key={qi}
              question={q}
              index={qi}
              total={quiz.length}
              selectedIndex={answers[qi]}
              onSelect={(oi) => select(qi, oi)}
              submitted={submitted}
            />
          ))
        }

        {/* Action bar */}
        {quiz.length > 0 && status === "done" && !submitted && (
          <div className="action-bar">
            <div className="ai-badge">
              <div className="tiny-dot" />
              AI-evaluated
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn btn-ghost btn-sm" onClick={newQuiz}>New topic</button>
              <button
                className="btn btn-primary"
                onClick={submit}
                disabled={!allAnswered}
                title={!allAnswered ? "Answer all questions to submit" : ""}
              >
                Submit answers
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── APP ROOT ────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);        // { email, token }
  const [modal, setModal] = useState(null);      // null | "login" | "signup"

  const handleAuthSuccess = ({ email, token }) => {
    setUser({ email, token });
    setModal(null);
  };

  const logout = () => setUser(null);

  return (
    <>
      <StyleTag />

      <Navbar
        user={user}
        onSignIn={() => setModal("login")}
        onSignUp={() => setModal("signup")}
        onLogout={logout}
      />

      {user ? (
        <QuizPage token={user.token} />
      ) : (
        <LandingPage
          onSignIn={() => setModal("login")}
          onSignUp={() => setModal("signup")}
        />
      )}

      {modal && (
        <AuthModal
          mode={modal}
          onClose={() => setModal(null)}
          onSuccess={handleAuthSuccess}
        />
      )}
    </>
  );
}
