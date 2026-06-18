import React, { useState, useEffect } from 'react';
import { FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';
import { adminAPI } from '../../../services/api';
import { toast } from 'react-toastify';

const AdminTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingTask, setEditingTask] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await adminAPI.getTasks();
      setTasks(res.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      toast.error('Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    
    try {
      await adminAPI.deleteTask(id);
      setTasks(tasks.filter(task => task._id !== id));
      toast.success('Task deleted successfully');
    } catch (error) {
      console.error('Error deleting task:', error);
      toast.error('Failed to delete task');
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setShowEditModal(true);
  };

  const handleSaveEdit = async () => {
    try {
      await adminAPI.updateTask(editingTask._id, editingTask);
      setTasks(tasks.map(t => t._id === editingTask._id ? editingTask : t));
      setShowEditModal(false);
      setEditingTask(null);
      toast.success('Task updated successfully');
    } catch (error) {
      console.error('Error updating task:', error);
      toast.error('Failed to update task');
    }
  };

  const getStatusColor = (status) => {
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

  const filteredTasks = tasks.filter(task => 
    task.summary?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    task.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="admin-loading">Loading tasks...</div>;

  return (
    <div className="admin-table-container">
      <div className="admin-table-header">
        <div className="admin-search">
          <FiSearch size={18} />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="admin-table">
        <table>
          <thead>
            <tr>
              <th>Summary</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Creator</th>
              <th>Assigned To</th>
              <th>Due Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTasks.map((task) => (
              <tr key={task._id}>
                <td>
                  <div className="admin-task-summary">
                    <strong>{task.summary}</strong>
                    <p>{task.description}</p>
                  </div>
                </td>
                <td>
                  <span className="admin-badge" style={{ backgroundColor: `${getStatusColor(task.status)}20`, color: getStatusColor(task.status) }}>
                    {task.status}
                  </span>
                </td>
                <td>
                  <span className="admin-badge" style={{ backgroundColor: `${getPriorityColor(task.priority)}20`, color: getPriorityColor(task.priority) }}>
                    {task.priority}
                  </span>
                </td>
                <td>{task.creator?.firstName} {task.creator?.lastName}</td>
                <td>
                  {task.assignedTo?.map(user => `${user.firstName} ${user.lastName}`).join(', ') || 'Unassigned'}
                </td>
                <td>{new Date(task.dueDate).toLocaleDateString()}</td>
                <td>
                  <div className="admin-actions">
                    <button onClick={() => handleEdit(task)} className="admin-btn-edit">
                      <FiEdit2 size={16} />
                    </button>
                    <button onClick={() => handleDelete(task._id)} className="admin-btn-delete">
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
            <h3>Edit Task</h3>
            <div className="admin-form">
              <div className="admin-form-group">
                <label>Summary</label>
                <input
                  type="text"
                  value={editingTask?.summary || ''}
                  onChange={(e) => setEditingTask({...editingTask, summary: e.target.value})}
                />
              </div>
              <div className="admin-form-group">
                <label>Description</label>
                <textarea
                  value={editingTask?.description || ''}
                  onChange={(e) => setEditingTask({...editingTask, description: e.target.value})}
                />
              </div>
              <div className="admin-form-group">
                <label>Status</label>
                <select
                  value={editingTask?.status || 'TO DO'}
                  onChange={(e) => setEditingTask({...editingTask, status: e.target.value})}
                >
                  <option value="TO DO">TO DO</option>
                  <option value="IN PROGRESS">IN PROGRESS</option>
                  <option value="DONE">DONE</option>
                </select>
              </div>
              <div className="admin-form-group">
                <label>Priority</label>
                <select
                  value={editingTask?.priority || 'MEDIUM'}
                  onChange={(e) => setEditingTask({...editingTask, priority: e.target.value})}
                >
                  <option value="HIGH">HIGH</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="LOW">LOW</option>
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

export default AdminTasks;
