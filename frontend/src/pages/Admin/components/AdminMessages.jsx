import React, { useState, useEffect } from 'react';
import { FiTrash2, FiSearch } from 'react-icons/fi';
import { adminAPI } from '../../../services/api';
import { toast } from 'react-toastify';

const AdminMessages = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const res = await adminAPI.getMessages();
      setMessages(res.data);
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast.error('Failed to fetch messages');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;
    
    try {
      await adminAPI.deleteMessage(id);
      setMessages(messages.filter(message => message._id !== id));
      toast.success('Message deleted successfully');
    } catch (error) {
      console.error('Error deleting message:', error);
      toast.error('Failed to delete message');
    }
  };

  const filteredMessages = messages.filter(message => 
    message.content?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    message.sender?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    message.sender?.lastName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="admin-loading">Loading messages...</div>;

  return (
    <div className="admin-table-container">
      <div className="admin-table-header">
        <div className="admin-search">
          <FiSearch size={18} />
          <input
            type="text"
            placeholder="Search messages..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="admin-table">
        <table>
          <thead>
            <tr>
              <th>Sender</th>
              <th>Receiver</th>
              <th>Content</th>
              <th>Room ID</th>
              <th>Read</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredMessages.map((message) => (
              <tr key={message._id}>
                <td>{message.sender?.firstName} {message.sender?.lastName}</td>
                <td>{message.receiver ? `${message.receiver.firstName} ${message.receiver.lastName}` : 'Group'}</td>
                <td className="admin-message-content">{message.content}</td>
                <td>{message.roomId}</td>
                <td>
                  <span className={`admin-badge ${message.read ? 'read' : 'unread'}`}>
                    {message.read ? 'Read' : 'Unread'}
                  </span>
                </td>
                <td>{new Date(message.createdAt).toLocaleString()}</td>
                <td>
                  <div className="admin-actions">
                    <button onClick={() => handleDelete(message._id)} className="admin-btn-delete">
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

export default AdminMessages;
