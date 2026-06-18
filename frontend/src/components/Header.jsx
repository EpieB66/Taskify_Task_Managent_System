import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  FiSearch, FiPlus, FiMenu, FiUser, FiLogOut,
  FiSettings, FiChevronDown, FiSun, FiMoon, FiGlobe
} from 'react-icons/fi';
import PricingModal from './PricingModal';
import NotificationBell from './NotificationBell';
import './Header.css';

const Header = ({ toggleSidebar }) => {
  const { user, logout } = useAuth();
  const { isDarkMode, toggleDarkMode, language, toggleLanguage, t } = useTheme();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [showPricingModal, setShowPricingModal] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) navigate(`/tasks?search=${encodeURIComponent(searchQuery)}`);
  };

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <>
      <header className="dashboard-header">
        <div className="header-left">
          <button className="menu-toggle" onClick={toggleSidebar}>
            <FiMenu size={24} />
          </button>
          <Link to="/dashboard" className="header-logo">
            <span className="logo-text gradient-text">Taskify</span>
          </Link>
        </div>

        <div className="header-center">
          <form className="search-form" onSubmit={handleSearch}>
            <FiSearch className="search-icon" />
            <input
              type="text"
              placeholder={t('searchTasks')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </form>
        </div>

        <div className="header-right">
          {/* Language toggle */}
          <button
            className="header-icon-btn lang-toggle"
            onClick={toggleLanguage}
            title={language === 'en' ? 'Switch to French' : 'Passer en anglais'}
          >
            <FiGlobe size={16} />
            <span className="lang-label">{language === 'en' ? 'FR' : 'EN'}</span>
          </button>

          {/* Dark / Light mode toggle */}
          <button
            className={`header-icon-btn theme-toggle ${isDarkMode ? 'dark-active' : 'light-active'}`}
            onClick={toggleDarkMode}
            title={isDarkMode ? t('lightMode') : t('darkMode')}
          >
            <span className="theme-track">
              <span className="theme-thumb">
                {isDarkMode ? <FiMoon size={12} /> : <FiSun size={12} />}
              </span>
            </span>
          </button>

          <Link to="/create-task" className="create-btn gradient-bg">
            <FiPlus size={18} />
            <span>{t('create')}</span>
          </Link>

          <NotificationBell />

          <div className="profile-dropdown">
            <button
              className="profile-btn"
              onClick={() => setShowDropdown(!showDropdown)}
            >
              <div className="profile-avatar">
                {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
              </div>
              <span className="profile-name">{user?.firstName}</span>
              <FiChevronDown size={16} />
            </button>

            {showDropdown && (
              <div className="dropdown-menu">
                <Link to="/profile" className="dropdown-item" onClick={() => setShowDropdown(false)}>
                  <FiUser size={16} /><span>{t('profile')}</span>
                </Link>
                <Link to="/profile" className="dropdown-item" onClick={() => setShowDropdown(false)}>
                  <FiSettings size={16} /><span>{t('settings')}</span>
                </Link>
                <hr className="dropdown-divider" />
                <button className="dropdown-item logout" onClick={handleLogout}>
                  <FiLogOut size={16} /><span>{t('logout')}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {showPricingModal && <PricingModal onClose={() => setShowPricingModal(false)} />}
    </>
  );
};

export default Header;
