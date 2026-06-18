import React, { useState, useEffect } from 'react';
import { FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';
import { adminAPI } from '../../../services/api';
import { toast } from 'react-toastify';

const AdminProjects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingProject, setEditingProject] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await adminAPI.getProjects();
      setProjects(res.data);
    } catch (error) {
      console.error('Error fetching projects:', error);
      toast.error('Failed to fetch projects');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    
    try {
      await adminAPI.deleteProject(id);
      setProjects(projects.filter(project => project._id !== id));
      toast.success('Project deleted successfully');
    } catch (error) {
      console.error('Error deleting project:', error);
      toast.error('Failed to delete project');
    }
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setShowEditModal(true);
  };

  const handleSaveEdit = async () => {
    try {
      await adminAPI.updateProject(editingProject._id, editingProject);
      setProjects(projects.map(p => p._id === editingProject._id ? editingProject : p));
      setShowEditModal(false);
      setEditingProject(null);
      toast.success('Project updated successfully');
    } catch (error) {
      console.error('Error updating project:', error);
      toast.error('Failed to update project');
    }
  };

  const filteredProjects = projects.filter(project => 
    project.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="admin-loading">Loading projects...</div>;

  return (
    <div className="admin-table-container">
      <div className="admin-table-header">
        <div className="admin-search">
          <FiSearch size={18} />
          <input
            type="text"
            placeholder="Search projects..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="admin-table">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Description</th>
              <th>Project Lead</th>
              <th>Members</th>
              <th>Tasks</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProjects.map((project) => (
              <tr key={project._id}>
                <td><strong>{project.title}</strong></td>
                <td>{project.description || '-'}</td>
                <td>{project.projectLead?.firstName} {project.projectLead?.lastName}</td>
                <td>{project.members?.length || 0}</td>
                <td>{project.tasks?.length || 0}</td>
                <td>{new Date(project.createdAt).toLocaleDateString()}</td>
                <td>
                  <div className="admin-actions">
                    <button onClick={() => handleEdit(project)} className="admin-btn-edit">
                      <FiEdit2 size={16} />
                    </button>
                    <button onClick={() => handleDelete(project._id)} className="admin-btn-delete">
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
            <h3>Edit Project</h3>
            <div className="admin-form">
              <div className="admin-form-group">
                <label>Title</label>
                <input
                  type="text"
                  value={editingProject?.title || ''}
                  onChange={(e) => setEditingProject({...editingProject, title: e.target.value})}
                />
              </div>
              <div className="admin-form-group">
                <label>Description</label>
                <textarea
                  value={editingProject?.description || ''}
                  onChange={(e) => setEditingProject({...editingProject, description: e.target.value})}
                />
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

export default AdminProjects;
