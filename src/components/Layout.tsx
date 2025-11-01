import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="navbar-container">
          <Link to="/dashboard" className="navbar-brand">
            🔄 SlotSwapper
          </Link>
          <div className="navbar-links">
            <Link
              to="/dashboard"
              className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
            >
              My Calendar
            </Link>
            <Link
              to="/marketplace"
              className={`nav-link ${isActive('/marketplace') ? 'active' : ''}`}
            >
              Marketplace
            </Link>
            <Link
              to="/requests"
              className={`nav-link ${isActive('/requests') ? 'active' : ''}`}
            >
              Requests
            </Link>
          </div>
          <div className="navbar-user">
            <span className="user-name">👤 {user?.name}</span>
            <button onClick={handleLogout} className="btn-logout">
              Logout
            </button>
          </div>
        </div>
      </nav>
      <main className="main-content">{children}</main>
    </div>
  );
};

export default Layout;

