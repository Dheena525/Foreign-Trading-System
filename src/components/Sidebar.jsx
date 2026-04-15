import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
  { id: 'trade', label: 'Trade', icon: '💱' },
  { id: 'history', label: 'History', icon: '📋' },
  { id: 'analytics', label: 'Analytics & Alerts', icon: '📈' },
  { id: 'profile', label: 'Profile', icon: '👤' },
];

export default function Sidebar({ currentPage, onNavigate, isOpen }) {
  const { user, kycStatus, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span className="sidebar-logo">EasyFX</span>
          <div
            className={`theme-toggle ${theme}`}
            onClick={toggleTheme}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            <div className="theme-toggle-knob" />
          </div>
        </div>
      </div>
      <nav className="sidebar-nav">
        {navItems.map(item => (
          <button
            key={item.id}
            className={`sidebar-link ${currentPage === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
            id={`nav-${item.id}`}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
            {item.id === 'profile' && (
              <span className="nav-badge">
                {kycStatus === 'approved' ? (
                  <span className="badge badge-success"><span className="badge-dot" />Verified</span>
                ) : kycStatus === 'pending' ? (
                  <span className="badge badge-warning"><span className="badge-dot" />Pending</span>
                ) : null}
              </span>
            )}
          </button>
        ))}
      </nav>
      <div className="sidebar-user">
        <div className="sidebar-avatar">{initials}</div>
        <div className="sidebar-user-info">
          <div className="sidebar-user-name">{user?.name || 'User'}</div>
          <div className="sidebar-user-email">{user?.email}</div>
        </div>
        <button
          onClick={logout}
          title="Logout"
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            fontSize: '1.1rem',
            padding: '6px',
            borderRadius: 'var(--radius-sm)',
            transition: 'var(--transition-base)',
          }}
          onMouseEnter={e => e.target.style.color = 'var(--danger)'}
          onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}
          id="logout-btn"
        >
          🚪
        </button>
      </div>
    </aside>
  );
}
