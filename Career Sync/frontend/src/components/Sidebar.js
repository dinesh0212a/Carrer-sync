import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const initials = (name = '') => name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
const avatarColor = (role) => role === 'mentor' ? 'avatar-teal' : 'avatar-blue';

export default function Sidebar({ unreadCount = 0 }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isMentor = user?.role === 'mentor';

  const userLinks = [
    { to: '/dashboard',        icon: '⬛', label: 'Dashboard' },
    { to: '/jobs',             icon: '💼', label: 'Browse Jobs' },
    { to: '/my-applications',  icon: '📋', label: 'My Applications' },
    { to: '/chat',             icon: '💬', label: 'Messages', badge: unreadCount },
  ];

  const mentorLinks = [
    { to: '/mentor/dashboard',    icon: '⬛', label: 'Dashboard' },
    { to: '/mentor/jobs',         icon: '📢', label: 'My Vacancies' },
    { to: '/mentor/applications', icon: '👥', label: 'Applications' },
    { to: '/chat',                icon: '💬', label: 'Messages', badge: unreadCount },
  ];

  const links = isMentor ? mentorLinks : userLinks;

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-mark">
          <div className="logo-icon">✦</div>
          EduPath
        </div>
        <div className="logo-badge">{isMentor ? 'Mentor Portal' : 'Student Portal'}</div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">Navigation</div>
        {links.map(({ to, icon, label, badge }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
            <span className="nav-icon">{icon}</span>
            {label}
            {badge > 0 && <span className="nav-badge">{badge}</span>}
          </NavLink>
        ))}

        {!isMentor && (
          <>
            <div className="nav-section-label" style={{ marginTop: 12 }}>Career Tools</div>
            <NavLink to="/career-path" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <span className="nav-icon">🗺</span> Career Path
            </NavLink>
            <NavLink to="/mentors" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <span className="nav-icon">🏆</span> Find Mentors
            </NavLink>
          </>
        )}
      </nav>

      <div className="sidebar-footer">
        <div className="user-chip" onClick={() => {}}>
          <div className={`avatar ${avatarColor(user?.role)}`}>{initials(user?.name)}</div>
          <div className="user-info">
            <div className="user-name">{user?.name}</div>
            <div className="user-role">
              <span className={`role-pill ${isMentor ? 'role-mentor' : 'role-user'}`}>
                {isMentor ? '★ Mentor' : 'Student'}
              </span>
            </div>
          </div>
        </div>
        <button className="nav-item" style={{ marginTop: 4, color: 'var(--red)' }} onClick={() => { logout(); navigate('/'); }}>
          <span className="nav-icon">→</span> Sign Out
        </button>
      </div>
    </aside>
  );
}
