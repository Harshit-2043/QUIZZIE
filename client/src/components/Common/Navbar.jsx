import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import './navbar.css';

export const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();

  const handleLogout = async () => {
    await logout();
    window.location.href = '/login';
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <div className="nav-brand">
          <h1>AI Quiz</h1>
        </div>
        
        <div className="nav-menu">
          {isAuthenticated ? (
            <>
              <span className="nav-user">Welcome, {user?.name}</span>
              <button onClick={handleLogout} className="btn-danger">
                Logout
              </button>
            </>
          ) : null}
        </div>
      </div>
    </nav>
  );
};
