import React, { useState, useEffect } from 'react';
import { FiTrash2, FiSearch } from 'react-icons/fi';
import { adminAPI } from '../../../services/api';
import { toast } from 'react-toastify';

const AdminHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await adminAPI.getHistory();
      setHistory(res.data);
    } catch (error) {
      console.error('Error fetching history:', error);
      toast.error('Failed to fetch history');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this history entry?')) return;
    
    try {
      await adminAPI.deleteHistory(id);
      setHistory(history.filter(h => h._id !== id));
      toast.success('History entry deleted successfully');
    } catch (error) {
      console.error('Error deleting history:', error);
      toast.error('Failed to delete history');
    }
  };

  const filteredHistory = history.filter(h => 
    h.task?.summary?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.user?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.user?.lastName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="admin-loading">Loading history...</div>;

  return (
    <div className="admin-table-container">
      <div className="admin-table-header">
        <div className="admin-search">
          <FiSearch size={18} />
          <input
            type="text"
            placeholder="Search history..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="admin-table">
        <table>
          <thead>
            <tr>
              <th>Task Summary</th>
              <th>User</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Completed At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredHistory.map((entry) => (
              <tr key={entry._id}>
                <td><strong>{entry.task?.summary || 'N/A'}</strong></td>
                <td>{entry.user?.firstName} {entry.user?.lastName}</td>
                <td>
                  <span className="admin-badge">{entry.task?.status || 'N/A'}</span>
                </td>
                <td>
                  <span className="admin-badge">{entry.task?.priority || 'N/A'}</span>
                </td>
                <td>{new Date(entry.completedAt).toLocaleString()}</td>
                <td>
                  <div className="admin-actions">
                    <button onClick={() => handleDelete(entry._id)} className="admin-btn-delete">
                      <FiTrash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminHistory;
