import React, { useState, useEffect } from 'react';
import { FiTrendingUp, FiCheckCircle, FiClock, FiUsers, FiActivity } from 'react-icons/fi';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { analyticsAPI } from '../../services/api';
import './style/Analytics.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [weeklyData, setWeeklyData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const [analyticsRes, weeklyRes] = await Promise.all([
        analyticsAPI.getDashboard(),
        analyticsAPI.getWeekly()
      ]);
      setAnalytics(analyticsRes.data);
      setWeeklyData(weeklyRes.data);
    } catch (error) {
      console.error('Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  };

  const lineChartData = {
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

  const lineChartOptions = {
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
        padding: 12
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 50,
        grid: { color: 'rgba(0,0,0,0.05)' }
      },
      x: {
        grid: { display: false }
      }
    }
  };

  const doughnutData = {
    labels: ['Completed', 'In Progress', 'To Do'],
    datasets: [
      {
        data: [
          analytics?.completedProjects || 0,
          analytics?.runningProjects || 0,
          analytics?.todoProjects || 0
        ],
        backgroundColor: ['#22C55E', '#F59E0B', '#94A3B8'],
        borderWidth: 0,
        cutout: '70%'
      }
    ]
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 20,
          usePointStyle: true
        }
      }
    }
  };

  if (loading) {
    return (
      <div className="analytics-loading">
        <div className="loading-spinner"></div>
        <p>Loading analytics...</p>
      </div>
    );
  }

  const stats = [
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
      icon: FiActivity,
      label: 'Total Projects',
      value: analytics?.totalProjects || 0,
      color: '#3B82F6'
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

  const completionRate = analytics?.totalProjects > 0 
    ? Math.round((analytics.completedProjects / analytics.totalProjects) * 100) 
    : 0;

  return (
    <div className="analytics-page">
      <div className="page-header">
        <h1 className="page-title">Analytics</h1>
        <p className="page-subtitle">Track your performance and productivity</p>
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

      {/* Charts Grid */}
      <div className="charts-grid">
        <div className="chart-card">
          <div className="card-header">
            <h2 className="card-title">
              <FiTrendingUp size={20} />
              Weekly Progress
            </h2>
          </div>
          <div className="chart-container large">
            <Line data={lineChartData} options={lineChartOptions} />
          </div>
        </div>

        <div className="chart-card">
          <div className="card-header">
            <h2 className="card-title">
              <FiActivity size={20} />
              Task Distribution
            </h2>
          </div>
          <div className="chart-container">
            <Doughnut data={doughnutData} options={doughnutOptions} />
          </div>
        </div>
      </div>

      {/* Completion Rate Card */}
      <div className="completion-card">
        <div className="completion-header">
          <h2>Overall Completion Rate</h2>
          <span className="completion-percentage">{completionRate}%</span>
        </div>
        <div className="completion-bar-container">
          <div 
            className="completion-bar"
            style={{ width: `${completionRate}%` }}
          />
        </div>
        <p className="completion-text">
          You have completed {analytics?.completedProjects || 0} out of {analytics?.totalProjects || 0} tasks
        </p>
      </div>
    </div>
  );
};

export default Analytics;
