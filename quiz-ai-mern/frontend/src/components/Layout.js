import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, BookOpen, Trophy, User, LogOut,
  Plus, Sparkles, BrainCircuit, BarChart3
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const isTeacher = user?.role === 'teacher' || user?.role === 'admin';

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <NavLink to="/dashboard" className="sidebar-logo">
          <div className="logo-icon">🧠</div>
          <div className="logo-text">Quiz<span>AI</span></div>
        </NavLink>

        <nav className="sidebar-nav">
          <div className="nav-section">
            <div className="nav-section-label">Main</div>
            <NavLink to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <LayoutDashboard size={18} /> Dashboard
            </NavLink>
            <NavLink to="/quizzes" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <BookOpen size={18} /> Browse Quizzes
            </NavLink>
            <NavLink to="/leaderboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <Trophy size={18} /> Leaderboard
            </NavLink>
          </div>

          {isTeacher && (
            <div className="nav-section">
              <div className="nav-section-label">Create</div>
              <NavLink to="/create-quiz" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                <Plus size={18} /> Create Quiz
              </NavLink>
              <NavLink to="/ai-generate" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                <Sparkles size={18} /> AI Generate
              </NavLink>
            </div>
          )}

          <div className="nav-section">
            <div className="nav-section-label">Account</div>
            <NavLink to="/profile" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <User size={18} /> Profile
            </NavLink>
            <button className="nav-item" onClick={handleLogout} style={{ width: '100%', background: 'none', border: 'none' }}>
              <LogOut size={18} /> Logout
            </button>
          </div>
        </nav>

        <div className="sidebar-user">
          <div className="user-avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <div className="user-info">
            <div className="user-name">{user?.name}</div>
            <div className="user-role">{user?.role}</div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <div className="page-container">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
