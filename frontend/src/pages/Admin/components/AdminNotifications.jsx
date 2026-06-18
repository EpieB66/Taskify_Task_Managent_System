import React, { useState, useEffect } from 'react';
import { FiTrash2, FiSearch } from 'react-icons/fi';
import { adminAPI } from '../../../services/api';
import { toast } from 'react-toastify';

const AdminNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await adminAPI.getNotifications();
      setNotifications(res.data);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      toast.error('Failed to fetch notifications');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this notification?')) return;
    
    try {
      await adminAPI.deleteNotification(id);
      setNotifications(notifications.filter(notification => notification._id !== id));
      toast.success('Notification deleted successfully');
    } catch (error) {
      console.error('Error deleting notification:', error);
      toast.error('Failed to delete notification');
    }
  };

  const filteredNotifications = notifications.filter(notification => 
    notification.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    notification.sender?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    notification.recipient?.firstName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="admin-loading">Loading notifications...</div>;

  return (
    <div className="admin-table-container">
      <div className="admin-table-header">
        <div className="admin-search">
          <FiSearch size={18} />
          <input
            type="text"
            placeholder="Search notifications..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="admin-table">
        <table>
          <thead>
            <tr>
              <th>Type</th>
              <th>Sender</th>
              <th>Recipient</th>
              <th>Message</th>
              <th>Task</th>
              <th>Read</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredNotifications.map((notification) => (
              <tr key={notification._id}>
                <td>
                  <span className="admin-badge notification-type">{notification.type}</span>
                </td>
                <td>{notification.sender?.firstName} {notification.sender?.lastName}</td>
                <td>{notification.recipient?.firstName} {notification.recipient?.lastName}</td>
                <td className="admin-notification-message">{notification.message}</td>
                <td>{notification.task?.summary || '-'}</td>
                <td>
                  <span className={`admin-badge ${notification.read ? 'read' : 'unread'}`}>
                    {notification.read ? 'Read' : 'Unread'}
                  </span>
                </td>
                <td>{new Date(notification.createdAt).toLocaleString()}</td>
                <td>
                  <div className="admin-actions">
                    <button onClick={() => handleDelete(notification._id)} className="admin-btn-delete">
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

export default AdminNotifications;
