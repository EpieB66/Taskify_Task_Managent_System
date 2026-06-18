import React, { useState, useEffect } from 'react';
import {
  FiUser, FiMail, FiLock, FiCamera, FiSave,
  FiBell, FiGlobe, FiShield, FiSun, FiMoon, FiCheck
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { toast } from 'react-toastify';
import axios from 'axios';
import './style/Profile.css';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const { isDarkMode, toggleDarkMode, language, setLang, t } = useTheme();

  const [activeTab, setActiveTab] = useState('profile');
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: user?.settings?.emailNotifications ?? true,
    deadlineNotifications: user?.settings?.deadlineNotifications ?? true,
    chatNotifications: user?.settings?.chatNotifications ?? true,
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleNotificationToggle = async (setting) => {
    try {
      const newValue = !notificationSettings[setting];
      setNotificationSettings(prev => ({ ...prev, [setting]: newValue }));
      
      await axios.put('/api/users/settings', { [setting]: newValue }, {
        withCredentials: true
      });
      
      toast.success(language === 'fr' ? 'Paramètres mis à jour !' : 'Settings updated successfully!');
    } catch (error) {
      console.error('Error updating notification settings:', error);
      setNotificationSettings(prev => ({ ...prev, [setting]: !notificationSettings[setting] }));
      toast.error(language === 'fr' ? 'Erreur de mise à jour' : 'Failed to update settings');
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (updateProfile) await updateProfile({ name: formData.name, email: formData.email });
      toast.success(language === 'fr' ? 'Profil mis à jour !' : 'Profile updated successfully!');
    } catch (error) {
      toast.error(error.message || (language === 'fr' ? 'Erreur de mise à jour' : 'Failed to update profile'));
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (formData.newPassword !== formData.confirmPassword) {
      toast.error(language === 'fr' ? 'Les mots de passe ne correspondent pas' : 'Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      toast.success(language === 'fr' ? 'Mot de passe mis à jour !' : 'Password updated successfully!');
      setFormData({ ...formData, currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error(error.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'profile',       icon: FiUser,    label: t('profile') },
    { id: 'security',      icon: FiShield,  label: t('security') },
    { id: 'notifications', icon: FiBell,    label: t('notifications') },
    { id: 'preferences',   icon: FiGlobe,   label: t('preferences') },
  ];

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="profile-avatar-wrap">
          <img
            src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(`${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'User')}&background=3B82F6&color=fff&size=120`}
            alt={user?.firstName}
          />
          <button className="avatar-upload"><FiCamera /></button>
        </div>
        <div className="profile-info">
          <h1>{user?.firstName} {user?.lastName}</h1>
          <p>{user?.email}</p>
          <span className="user-role badge-gradient">{user?.role || 'Member'}</span>
        </div>
      </div>

      <div className="profile-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <tab.icon size={16} /> {tab.label}
          </button>
        ))}
      </div>

      <div className="profile-content">
        {/* ── Profile tab ── */}
        {activeTab === 'profile' && (
          <form className="profile-form" onSubmit={handleProfileUpdate}>
            <h2>{t('personalInfo')}</h2>
            <div className="form-group">
              <label><FiUser /> {t('fullName')}</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange}
                placeholder={t('fullName')} />
            </div>
            <div className="form-group">
              <label><FiMail /> {t('email')}</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange}
                placeholder={t('email')} />
            </div>
            <button type="submit" className="save-btn" disabled={loading}>
              <FiSave /> {loading ? t('saving') : t('saveChanges')}
            </button>
          </form>
        )}

        {/* ── Security tab ── */}
        {activeTab === 'security' && (
          <form className="profile-form" onSubmit={handlePasswordUpdate}>
            <h2>{t('security')}</h2>
            {['currentPassword', 'newPassword', 'confirmPassword'].map((field, i) => (
              <div className="form-group" key={field}>
                <label><FiLock /> {['Current Password','New Password','Confirm New Password'][i]}</label>
                <input type="password" name={field} value={formData[field]} onChange={handleChange}
                  placeholder={['Current password','New password','Confirm password'][i]} />
              </div>
            ))}
            <button type="submit" className="save-btn" disabled={loading}>
              <FiSave /> {loading ? t('saving') : t('update')} Password
            </button>
          </form>
        )}

        {/* ── Notifications tab ── */}
        {activeTab === 'notifications' && (
          <div className="settings-section">
            <h2>{t('notifications')}</h2>
            {[
              { key: 'emailNotifications', title: 'Email Notifications', desc: 'Receive email updates about task assignments and group additions' },
              { key: 'deadlineNotifications', title: 'Deadline Notifications', desc: 'Receive notifications for upcoming task deadlines' },
              { key: 'chatNotifications', title: 'Chat Notifications', desc: 'Receive push notifications for chat messages' },
            ].map((item, i) => (
              <div className="setting-item" key={i}>
                <div className="setting-info">
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
                <label className="toggle">
                  <input 
                    type="checkbox" 
                    checked={notificationSettings[item.key]}
                    onChange={() => handleNotificationToggle(item.key)}
                  />
                  <span className="slider"></span>
                </label>
              </div>
            ))}
          </div>
        )}

        {/* ── Preferences tab ── */}
        {activeTab === 'preferences' && (
          <div className="settings-section">
            <h2>{t('appPreferences')}</h2>

            {/* Theme toggle */}
            <div className="setting-item pref-item">
              <div className="setting-info">
                <h3>{t('themeLabel')}</h3>
                <p>{isDarkMode ? t('enableLightMode') : t('enableDarkMode')}</p>
              </div>
              <div className="theme-choice-row">
                <button
                  className={`theme-choice-btn ${!isDarkMode ? 'selected' : ''}`}
                  onClick={() => { if (isDarkMode) toggleDarkMode(); }}
                >
                  <FiSun size={18} />
                  <span>{t('lightMode')}</span>
                  {!isDarkMode && <FiCheck size={13} className="choice-check" />}
                </button>
                <button
                  className={`theme-choice-btn ${isDarkMode ? 'selected dark' : ''}`}
                  onClick={() => { if (!isDarkMode) toggleDarkMode(); }}
                >
                  <FiMoon size={18} />
                  <span>{t('darkMode')}</span>
                  {isDarkMode && <FiCheck size={13} className="choice-check" />}
                </button>
              </div>
            </div>

            {/* Language selector */}
            <div className="setting-item pref-item">
              <div className="setting-info">
                <h3>{t('languageLabel')}</h3>
                <p>{t('selectLanguage')}</p>
              </div>
              <div className="lang-choice-row">
                <button
                  className={`lang-choice-btn ${language === 'en' ? 'selected' : ''}`}
                  onClick={() => setLang('en')}
                >
                  🇬🇧 <span>{t('english')}</span>
                  {language === 'en' && <FiCheck size={13} className="choice-check" />}
                </button>
                <button
                  className={`lang-choice-btn ${language === 'fr' ? 'selected' : ''}`}
                  onClick={() => setLang('fr')}
                >
                  🇫🇷 <span>{t('french')}</span>
                  {language === 'fr' && <FiCheck size={13} className="choice-check" />}
                </button>
              </div>
            </div>

            {/* Timezone */}
            <div className="setting-item">
              <div className="setting-info">
                <h3>{t('timezone')}</h3>
                <p>{language === 'fr' ? 'Définissez votre fuseau horaire local' : 'Set your local time zone'}</p>
              </div>
              <select className="setting-select">
                <option value="utc">UTC</option>
                <option value="est">Eastern Time (ET)</option>
                <option value="pst">Pacific Time (PT)</option>
                <option value="cet">Central European (CET)</option>
              </select>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;