import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  FiGrid, FiPlusSquare, FiCheckSquare, FiCalendar,
  FiBarChart2, FiUsers, FiClock, FiUser,
  FiMessageSquare, FiLogOut, FiX, FiLock
} from 'react-icons/fi';
import './Sidebar.css';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { logout, isPremium } = useAuth();
  const { t } = useTheme();

  const menuItems = [
    { path: '/dashboard',   icon: FiGrid,         labelKey: 'dashboard' },
    { path: '/create-task', icon: FiPlusSquare,   labelKey: 'createTask' },
    { path: '/tasks',       icon: FiCheckSquare,  labelKey: 'tasks' },
    { path: '/calendar',    icon: FiCalendar,     labelKey: 'calendar' },
    { path: '/analytics',   icon: FiBarChart2,    labelKey: 'analytics' },
    { path: '/team',        icon: FiUsers,        labelKey: 'team' },
    { path: '/history',     icon: FiClock,        labelKey: 'history' },
  ];

  const generalItems = [
    { path: '/profile', icon: FiUser,          labelKey: 'profile' },
    { path: '/chat',    icon: FiMessageSquare, labelKey: 'chat', premium: true },
  ];

  return (
    <>
      <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <span className="sidebar-logo gradient-text">Taskify</span>
          <button className="sidebar-close" onClick={toggleSidebar}>
            <FiX size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section">
            <span className="nav-section-title">{t('menu')}</span>
            <ul className="nav-list">
              {menuItems.map((item) => (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  >
                    <item.icon size={20} />
                    <span>{t(item.labelKey)}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="nav-section">
            <span className="nav-section-title">{t('general')}</span>
            <ul className="nav-list">
              {generalItems.map((item) => (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    className={({ isActive }) =>
                      `nav-link ${isActive ? 'active' : ''} ${item.premium && !isPremium ? 'premium-locked' : ''}`
                    }
                  >
                    <item.icon size={20} />
                    <span>{t(item.labelKey)}</span>
                    {item.premium && !isPremium && <FiLock size={14} className="lock-icon" />}
                  </NavLink>
                </li>
              ))}
              <li>
                <button className="nav-link logout-btn" onClick={logout}>
                  <FiLogOut size={20} />
                  <span>{t('logout')}</span>
                </button>
              </li>
            </ul>
          </div>
        </nav>
      </aside>

      {isOpen && <div className="sidebar-overlay" onClick={toggleSidebar} />}
    </>
  );
};

export default Sidebar;