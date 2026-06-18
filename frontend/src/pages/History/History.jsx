import React, { useState, useEffect } from 'react';
import { FiClock, FiSearch, FiTrash2, FiCalendar, FiCheckCircle } from 'react-icons/fi';
import { format } from 'date-fns';
import { toast } from 'react-toastify';
import { analyticsAPI, taskAPI } from '../../services/api';
import './style/History.css';

const History = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await analyticsAPI.getHistory();
      setHistory(res.data);
    } catch (error) {
      console.error('Failed to fetch history:', error);
      toast.error('Failed to fetch completed tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTask = async (historyId) => {
    try {
      const historyItem = history.find(item => item._id === historyId);
      
      // Delete original task first if it exists
      if (historyItem?.originalTaskId) {
        try {
          await taskAPI.delete(historyItem.originalTaskId);
          console.log('Original task deleted:', historyItem.originalTaskId);
        } catch (taskError) {
          console.warn('Could not delete original task (it may have already been deleted):', taskError.response?.status, taskError.message);
        }
      }
      
      // Then delete history record
      await analyticsAPI.deleteHistory(historyId);
      console.log('History record deleted:', historyId);
      
      toast.success('Task deleted successfully');
      fetchHistory();
    } catch (error) {
      console.error('Failed to delete task. Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        message: error.response?.data?.message || error.message,
        url: error.config?.url,
        method: error.config?.method
      });
      toast.error(error.response?.data?.message || 'Failed to delete task');
    }
  };

  const handleClearHistory = async () => {
    if (history.length === 0) {
      toast.info('No completed tasks to clear');
      return;
    }

    if (window.confirm('Are you sure you want to clear all completed tasks? This action cannot be undone.')) {
      try {
        // Delete all original tasks first
        for (const item of history) {
          if (item.originalTaskId) {
            try {
              await taskAPI.delete(item.originalTaskId);
            } catch (error) {
              console.error('Failed to delete original task:', error);
            }
          }
        }
        // Then clear history
        await analyticsAPI.clearHistory();
        toast.success('History cleared successfully');
        fetchHistory();
      } catch (error) {
        console.error('Failed to clear history:', error);
        toast.error('Failed to clear history');
      }
    }
  };

  const filteredHistory = history.filter((item) => {
    const matchesSearch = 
      item.task?.summary?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.task?.description?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'HIGH':
        return 'priority-high';
      case 'MEDIUM':
        return 'priority-medium';
      case 'LOW':
        return 'priority-low';
      default:
        return '';
    }
  };

  if (loading) {
    return (
      <div className="history-loading">
        <div className="spinner"></div>
        <p>Loading history...</p>
      </div>
    );
  }

  return (
    <div className="history-page">
      <div className="history-header">
        <div className="header-content">
          <h1>Completed Tasks History</h1>
          <p>View and manage all tasks marked as DONE</p>
        </div>
        {history.length > 0 && (
          <button className="clear-history-btn" onClick={handleClearHistory}>
            <FiTrash2 size={16} />
            Clear History
          </button>
        )}
      </div>

      <div className="history-filters">
        <div className="search-box">
          <FiSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search completed tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="history-grid">
        {filteredHistory.length === 0 ? (
          <div className="no-history">
            <FiClock size={48} />
            <p>{searchTerm ? 'No matching completed tasks found' : 'No completed tasks in history'}</p>
          </div>
        ) : (
          filteredHistory.map((item, index) => (
            <div key={item._id} className="history-card" style={{ animationDelay: `${index * 0.1}s` }}>
              <div className="card-header">
                <div className="status-badge">
                  <FiCheckCircle size={14} />
                  DONE
                </div>
                <span className={`priority-badge ${getPriorityColor(item.task?.priority)}`}>
                  {item.task?.priority}
                </span>
              </div>

              <h3 className="task-summary">{item.task?.summary}</h3>
              <p className="task-description">{item.task?.description}</p>

              <div className="task-dates">
                <div className="date-item">
                  <FiCalendar size={14} />
                  <span>Start: {format(new Date(item.task?.startDate), 'MMM dd, yyyy')}</span>
                </div>
                <div className="date-item">
                  <FiCalendar size={14} />
                  <span>Due: {format(new Date(item.task?.dueDate), 'MMM dd, yyyy')}</span>
                </div>
              </div>

              <div className="card-actions">
                <button
                  className="delete-btn"
                  onClick={() => handleDeleteTask(item._id)}
                  title="Delete task"
                >
                  <FiTrash2 size={16} />
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default History;
