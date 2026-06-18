import React, { useState, useEffect } from 'react';
import { FiUsers, FiCheckSquare, FiFolder, FiMessageSquare, FiBell, FiClock, FiBarChart2, FiSettings, FiLogOut } from 'react-icons/fi';
import { adminAPI } from '../../services/api';
import AdminDashboard from './components/AdminDashboard';
import AdminUsers from './components/AdminUsers';
import AdminTasks from './components/AdminTasks';
import AdminProjects from './components/AdminProjects';
import AdminMessages from './components/AdminMessages';
import AdminNotifications from './components/AdminNotifications';
import AdminHistory from './components/AdminHistory';
import './style/Admin.css';

const Admin = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(false);

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: FiBarChart2 },
    { id: 'users', label: 'Users', icon: FiUsers },
    { id: 'tasks', label: 'Tasks', icon: FiCheckSquare },
    { id: 'projects', label: 'Projects', icon: FiFolder },
    { id: 'messages', label: 'Messages', icon: FiMessageSquare },
    { id: 'notifications', label: 'Notifications', icon: FiBell },
    { id: 'history', label: 'History', icon: FiClock },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <AdminDashboard />;
      case 'users':
        return <AdminUsers />;
      case 'tasks':
        return <AdminTasks />;
      case 'projects':
        return <AdminProjects />;
      case 'messages':
        return <AdminMessages />;
      case 'notifications':
        return <AdminNotifications />;
      case 'history':
        return <AdminHistory />;
      default:
        return <AdminDashboard />;
    }
  };

  return (
    <div className="admin">
      <div className="admin-sidebar">
        <div className="admin-sidebar-header">
          <h1>Admin Panel</h1>
          <p>System Management</p>
        </div>
        <nav className="admin-nav">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                className={`admin-nav-item ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={20} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
      <div className="admin-content">
        <div className="admin-content-header">
          <h2>{tabs.find(t => t.id === activeTab)?.label || 'Dashboard'}</h2>
        </div>
        <div className="admin-content-body">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default Admin;
