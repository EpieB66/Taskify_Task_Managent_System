import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiFolder, FiCheckCircle, FiClock, FiUsers, FiTrendingUp, FiCalendar } from 'react-icons/fi';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { analyticsAPI } from '../../services/api';
import { format } from 'date-fns';
import './style/Dashboard.css';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Dashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [weeklyData, setWeeklyData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [analyticsRes, weeklyRes] = await Promise.all([
        analyticsAPI.getDashboard(),
        analyticsAPI.getWeekly()
      ]);
      setAnalytics(analyticsRes.data);
      setWeeklyData(weeklyRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const chartData = {
    labels: weeklyData.map(d => d.day),
    datasets: [
      {
        label: 'Tasks Created',
        data: weeklyData.map(d => d.created),
        fill: true,
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderColor: '#3B82F6',
        tension: 0.4,
        pointBackgroundColor: '#3B82F6',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 6
      },
      {
        label: 'Tasks Assigned',
        data: weeklyData.map(d => d.assigned),
        fill: true,
        backgroundColor: 'rgba(236, 72, 153, 0.1)',
        borderColor: '#EC4899',
        tension: 0.4,
        pointBackgroundColor: '#EC4899',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 6
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          usePointStyle: true,
          padding: 20
        }
      },
      tooltip: {
        backgroundColor: '#1E293B',
        titleColor: '#fff',
        bodyColor: '#fff',
        padding: 12,
        displayColors: true
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 50,
        grid: {
          color: 'rgba(0,0,0,0.05)'
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    }
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  const stats = [
    {
      icon: FiFolder,
      label: 'Total Projects',
      value: analytics?.totalProjects || 0,
      color: '#3B82F6'
    },
    {
      icon: FiCheckCircle,
      label: 'Completed',
      value: analytics?.completedProjects || 0,
      color: '#22C55E'
    },
    {
      icon: FiClock,
      label: 'In Progress',
      value: analytics?.runningProjects || 0,
      color: '#F59E0B'
    },
    {
      icon: FiTrendingUp,
      label: 'Tasks Created',
      value: analytics?.tasksCreated || 0,
      color: '#8B5CF6'
    },
    {
      icon: FiUsers,
      label: 'Tasks Assigned',
      value: analytics?.tasksAssigned || 0,
      color: '#EC4899'
    }
  ];

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Welcome back! Here is your overview</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        {stats.map((stat, index) => (
          <div key={index} className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: `${stat.color}15`, color: stat.color }}>
              <stat.icon size={24} />
            </div>
            <div className="stat-content">
              <h3 className="stat-value">{stat.value}</h3>
              <p className="stat-label">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="dashboard-grid">
        <Link to="/analytics" className="chart-card">
          <div className="card-header">
            <h2 className="card-title">
              <FiTrendingUp size={20} />
              Weekly Progress
            </h2>
            <span className="view-more">View Analytics</span>
          </div>
          <div className="chart-container">
            <Line data={chartData} options={chartOptions} />
          </div>
        </Link>

        <div className="reminder-card">
          <div className="card-header">
            <h2 className="card-title">
              <FiCalendar size={20} />
              Next Task
            </h2>
          </div>
          {analytics?.nextTask ? (
            <div className="reminder-content">
              <div className="reminder-info">
                <h3 className="reminder-title">{analytics.nextTask.summary}</h3>
                <p className="reminder-date">
                  Due: {format(new Date(analytics.nextTask.dueDate), 'MMM dd, yyyy')}
                </p>
                <span className={`priority-badge ${analytics.nextTask.priority.toLowerCase()}`}>
                  {analytics.nextTask.priority}
                </span>
              </div>
              <Link to="/tasks" className="reminder-btn">
                View Task
              </Link>
            </div>
          ) : (
            <div className="no-reminder">
              <p>No upcoming tasks</p>
              <Link to="/create-task" className="create-task-link">
                Create a new task
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Team Section */}
      <Link to="/team" className="team-card">
        <div className="card-header">
          <h2 className="card-title">
            <FiUsers size={20} />
            Your Team
          </h2>
          <span className="view-more">View Team</span>
        </div>
        <div className="team-content">
          <div className="team-stat">
            <span className="team-number">{analytics?.collaboratorsCount || 0}</span>
            <span className="team-label">Collaborators</span>
          </div>
          <p className="team-description">
            Collaborate with your team members to complete tasks efficiently.
          </p>
        </div>
      </Link>
    </div>
  );
};

export default Dashboard;
