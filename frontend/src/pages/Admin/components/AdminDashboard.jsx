import React, { useState, useEffect } from 'react';
import { FiUsers, FiCheckSquare, FiFolder, FiMessageSquare, FiBell, FiClock, FiTrendingUp } from 'react-icons/fi';
import { adminAPI, analyticsAPI } from '../../../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [weeklyData, setWeeklyData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    fetchWeeklyData();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await adminAPI.getStats();
      setStats(res.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchWeeklyData = async () => {
    try {
      const res = await analyticsAPI.getWeekly();
      setWeeklyData(res.data);
    } catch (error) {
      console.error('Error fetching weekly data:', error);
    }
  };

  if (loading) {
    return <div className="admin-loading">Loading dashboard...</div>;
  }

  const statCards = [
    { icon: FiUsers, label: 'Total Users', value: stats?.userCount || 0, color: '#3B82F6' },
    { icon: FiCheckSquare, label: 'Total Tasks', value: stats?.taskCount || 0, color: '#22C55E' },
    { icon: FiFolder, label: 'Total Projects', value: stats?.projectCount || 0, color: '#F59E0B' },
    { icon: FiMessageSquare, label: 'Total Messages', value: stats?.messageCount || 0, color: '#8B5CF6' },
    { icon: FiBell, label: 'Total Notifications', value: stats?.notificationCount || 0, color: '#EC4899' },
    { icon: FiClock, label: 'History Entries', value: stats?.historyCount || 0, color: '#6366F1' },
  ];

  const getTaskStatusColor = (status) => {
    switch (status) {
      case 'TO DO': return '#EF4444';
      case 'IN PROGRESS': return '#F59E0B';
      case 'DONE': return '#22C55E';
      default: return '#6B7280';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'HIGH': return '#EF4444';
      case 'MEDIUM': return '#F59E0B';
      case 'LOW': return '#22C55E';
      default: return '#6B7280';
    }
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-stats-grid">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="admin-stat-card">
              <div className="admin-stat-icon" style={{ backgroundColor: `${stat.color}15`, color: stat.color }}>
                <Icon size={24} />
              </div>
              <div className="admin-stat-content">
                <h3 className="admin-stat-value">{stat.value}</h3>
                <p className="admin-stat-label">{stat.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="admin-charts-grid">
        <div className="admin-chart-card">
          <h3>Tasks by Status</h3>
          <div className="admin-chart-content">
            {stats?.tasksByStatus?.map((item) => (
              <div key={item._id} className="admin-chart-bar">
                <div className="admin-chart-label">{item._id}</div>
                <div className="admin-chart-bar-container">
                  <div 
                    className="admin-chart-bar-fill" 
                    style={{ 
                      width: `${(item.count / stats.taskCount) * 100}%`,
                      backgroundColor: getTaskStatusColor(item._id)
                    }}
                  />
                </div>
                <div className="admin-chart-value">{item.count}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-chart-card">
          <h3>Tasks by Priority</h3>
          <div className="admin-chart-content">
            {stats?.tasksByPriority?.map((item) => (
              <div key={item._id} className="admin-chart-bar">
                <div className="admin-chart-label">{item._id}</div>
                <div className="admin-chart-bar-container">
                  <div 
                    className="admin-chart-bar-fill" 
                    style={{ 
                      width: `${(item.count / stats.taskCount) * 100}%`,
                      backgroundColor: getPriorityColor(item._id)
                    }}
                  />
                </div>
                <div className="admin-chart-value">{item.count}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-chart-card">
          <h3>Users by Subscription</h3>
          <div className="admin-chart-content">
            {stats?.usersBySubscription?.map((item) => (
              <div key={item._id} className="admin-chart-bar">
                <div className="admin-chart-label">{item._id}</div>
                <div className="admin-chart-bar-container">
                  <div 
                    className="admin-chart-bar-fill" 
                    style={{ 
                      width: `${(item.count / stats.userCount) * 100}%`,
                      backgroundColor: item._id === 'premium' ? '#8B5CF6' : '#6B7280'
                    }}
                  />
                </div>
                <div className="admin-chart-value">{item.count}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-chart-card">
          <h3>Weekly Tasks Created</h3>
          <div className="admin-chart-content">
            {weeklyData.map((item) => (
              <div key={item.day} className="admin-chart-bar">
                <div className="admin-chart-label">{item.day}</div>
                <div className="admin-chart-bar-container">
                  <div 
                    className="admin-chart-bar-fill" 
                    style={{ 
                      width: `${(item.created / 50) * 100}%`,
                      backgroundColor: '#3B82F6'
                    }}
                  />
                </div>
                <div className="admin-chart-value">{item.created}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
