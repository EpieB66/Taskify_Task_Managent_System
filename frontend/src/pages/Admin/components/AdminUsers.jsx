import React, { useState, useEffect } from 'react';
import { FiEdit2, FiTrash2, FiSearch, FiPlus } from 'react-icons/fi';
import { adminAPI } from '../../../services/api';
import { toast } from 'react-toastify';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingUser, setEditingUser] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await adminAPI.getUsers();
      setUsers(res.data);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    
    try {
      await adminAPI.deleteUser(id);
      setUsers(users.filter(user => user._id !== id));
      toast.success('User deleted successfully');
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error('Failed to delete user');
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setShowEditModal(true);
  };

  const handleSaveEdit = async () => {
    try {
      await adminAPI.updateUser(editingUser._id, editingUser);
      setUsers(users.map(u => u._id === editingUser._id ? editingUser : u));
      setShowEditModal(false);
      setEditingUser(null);
      toast.success('User updated successfully');
    } catch (error) {
      console.error('Error updating user:', error);
      toast.error('Failed to update user');
    }
  };

  const filteredUsers = users.filter(user => 
    user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="admin-loading">Loading users...</div>;

  return (
    <div className="admin-table-container">
      <div className="admin-table-header">
        <div className="admin-search">
          <FiSearch size={18} />
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="admin-table">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Job</th>
              <th>Subscription</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user._id}>
                <td>
                  <div className="admin-user-cell">
                    {user.profileImage && (
                      <img src={user.profileImage} alt="" className="admin-user-avatar" />
                    )}
                    <span>{user.firstName} {user.lastName}</span>
                  </div>
                </td>
                <td>{user.email}</td>
                <td>{user.job}</td>
                <td>
                  <span className={`admin-badge ${user.subscription === 'premium' ? 'premium' : 'basic'}`}>
                    {user.subscription}
                  </span>
                </td>
                <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                <td>
                  <div className="admin-actions">
                    <button onClick={() => handleEdit(user)} className="admin-btn-edit">
                      <FiEdit2 size={16} />
                    </button>
                    <button onClick={() => handleDelete(user._id)} className="admin-btn-delete">
                      <FiTrash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showEditModal && (
        <div className="admin-modal">
          <div className="admin-modal-content">
            <h3>Edit User</h3>
            <div className="admin-form">
              <div className="admin-form-group">
                <label>First Name</label>
                <input
                  type="text"
                  value={editingUser?.firstName || ''}
                  onChange={(e) => setEditingUser({...editingUser, firstName: e.target.value})}
                />
              </div>
              <div className="admin-form-group">
                <label>Last Name</label>
                <input
                  type="text"
                  value={editingUser?.lastName || ''}
                  onChange={(e) => setEditingUser({...editingUser, lastName: e.target.value})}
                />
              </div>
              <div className="admin-form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={editingUser?.email || ''}
                  onChange={(e) => setEditingUser({...editingUser, email: e.target.value})}
                />
              </div>
              <div className="admin-form-group">
                <label>Job</label>
                <input
                  type="text"
                  value={editingUser?.job || ''}
                  onChange={(e) => setEditingUser({...editingUser, job: e.target.value})}
                />
              </div>
              <div className="admin-form-group">
                <label>Subscription</label>
                <select
                  value={editingUser?.subscription || 'basic'}
                  onChange={(e) => setEditingUser({...editingUser, subscription: e.target.value})}
                >
                  <option value="basic">Basic</option>
                  <option value="premium">Premium</option>
                </select>
              </div>
              <div className="admin-modal-actions">
                <button onClick={() => setShowEditModal(false)} className="admin-btn-cancel">Cancel</button>
                <button onClick={handleSaveEdit} className="admin-btn-save">Save</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
