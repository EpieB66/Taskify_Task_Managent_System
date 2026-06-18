import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { FiSearch, FiMoreVertical, FiUserMinus, FiClipboard, FiUserPlus, FiX, FiPlus, FiCheck, FiArrowLeft, FiUsers, FiTrash2 } from 'react-icons/fi';
import { projectAPI, userAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import './style/Team.css';

const Team = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  // Create Project Modal - 2-step flow
  const [showCreateProjectModal, setShowCreateProjectModal] = useState(false);
  const [createStep, setCreateStep] = useState(1); // 1 = title, 2 = add members
  const [projectTitle, setProjectTitle] = useState('');
  const [pendingMembers, setPendingMembers] = useState([]); // staged members before project creation
  const [memberSearchQuery, setMemberSearchQuery] = useState('');
  const [memberSearchResults, setMemberSearchResults] = useState([]);
  const [memberSearching, setMemberSearching] = useState(false);
  const [creatingProject, setCreatingProject] = useState(false);

  // Add Member to existing project
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [memberStatus, setMemberStatus] = useState('member');
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await projectAPI.getAll();
      setProjects(res.data || []);
    } catch (error) {
      console.error('Failed to fetch projects:', error);
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  // ─── Step 1: title entry ──────────────────────────────────────────────────
  const handleNextStep = () => {
    if (!projectTitle.trim()) {
      toast.error('Project title is required');
      return;
    }
    setCreateStep(2);
  };

  // ─── Step 2: member search ────────────────────────────────────────────────
  const handleMemberSearch = async (query) => {
    setMemberSearchQuery(query);
    if (query.length < 2) {
      setMemberSearchResults([]);
      return;
    }
    setMemberSearching(true);
    try {
      const res = await userAPI.search(query);
      // Filter out already-staged members and current user
      const filtered = (res.data || []).filter(
        (u) =>
          u._id !== user?._id &&
          !pendingMembers.find((m) => m._id === u._id)
      );
      setMemberSearchResults(filtered);
    } catch (error) {
      console.error('Member search failed');
    } finally {
      setMemberSearching(false);
    }
  };

  const handleStageMember = (userObj) => {
    setPendingMembers((prev) => [...prev, userObj]);
    setMemberSearchResults((prev) => prev.filter((u) => u._id !== userObj._id));
    setMemberSearchQuery('');
  };

  const handleUnstageMember = (userId) => {
    setPendingMembers((prev) => prev.filter((m) => m._id !== userId));
  };

  // ─── Create Team (project + group chat) ───────────────────────────────────
  const handleCreateTeam = async () => {
    if (pendingMembers.length === 0) {
      toast.error('Add at least one member to create a team');
      return;
    }

    setCreatingProject(true);
    try {
      // 1. Create project
      const res = await projectAPI.create({ title: projectTitle });
      const newProject = res.data;

      // 2. Add each staged member to the project
      for (const member of pendingMembers) {
        try {
          await projectAPI.addMember(newProject._id, member._id, 'member');
        } catch (err) {
          console.error(`Failed to add member ${member._id}:`, err);
        }
      }

      // 3. Create group chat entry in localStorage
      const groupChat = {
        id: `group_${newProject._id}`,
        projectId: newProject._id,
        name: projectTitle,
        type: 'group',
        members: [
          // current user
          {
            _id: user?._id,
            firstName: user?.firstName,
            lastName: user?.lastName,
            email: user?.email,
          },
          ...pendingMembers.map((m) => ({
            _id: m._id,
            firstName: m.firstName,
            lastName: m.lastName,
            email: m.email,
          })),
        ],
        createdAt: new Date().toISOString(),
        messages: [],
      };

      const existing = JSON.parse(localStorage.getItem('taskify_group_chats') || '[]');
      existing.push(groupChat);
      localStorage.setItem('taskify_group_chats', JSON.stringify(existing));

      toast.success(`"${projectTitle}" team created with group chat!`);
      resetCreateModal();
      fetchProjects();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create project');
    } finally {
      setCreatingProject(false);
    }
  };

  const resetCreateModal = () => {
    setShowCreateProjectModal(false);
    setCreateStep(1);
    setProjectTitle('');
    setPendingMembers([]);
    setMemberSearchQuery('');
    setMemberSearchResults([]);
  };

  // ─── Existing member management ───────────────────────────────────────────
  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    try {
      const res = await userAPI.search(query);
      setSearchResults(res.data);
    } catch (error) {
      console.error('Search failed');
    } finally {
      setSearching(false);
    }
  };

  const handleAddMember = async (userId) => {
    try {
      await projectAPI.addMember(selectedProject._id, userId, memberStatus);
      toast.success('Member added successfully');
      setSearchQuery('');
      setSearchResults([]);
      setMemberStatus('member');
      setShowAddMemberModal(false);
      fetchProjects();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add member');
    }
  };

  const handleDeleteProject = async () => {
    if (!projectToDelete) return;
    setDeleting(true);
    try {
      await projectAPI.deleteProject(projectToDelete._id);
      toast.success(`"${projectToDelete.title}" group deleted`);
      setShowDeleteModal(false);
      setProjectToDelete(null);
      fetchProjects();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete group');
    } finally {
      setDeleting(false);
    }
  };

  const handleRemoveMember = async (projectId, memberId) => {
    try {
      await projectAPI.removeMember(projectId, memberId);
      toast.success('Member removed');
      setActiveDropdown(null);
      fetchProjects();
    } catch (error) {
      toast.error('Failed to remove member');
    }
  };

  const handleUpdateMemberStatus = async (projectId, memberId, newStatus) => {
    try {
      await projectAPI.updateMember(projectId, memberId, newStatus);
      toast.success('Member status updated');
      setActiveDropdown(null);
      fetchProjects();
    } catch (error) {
      toast.error('Failed to update member status');
    }
  };

  if (loading) {
    return (
      <div className="team-loading">
        <div className="loading-spinner"></div>
        <p>Loading projects...</p>
      </div>
    );
  }

  return (
    <div className="team-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Team &amp; Projects</h1>
          <p className="page-subtitle">Manage your projects and team members</p>
        </div>
        <button className="add-project-btn gradient-bg" onClick={() => { resetCreateModal(); setShowCreateProjectModal(true); }}>
          <FiPlus size={18} />
          <span>Create a Team</span>
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="no-projects">
          <FiClipboard size={48} />
          <h3>No projects yet</h3>
          <p>Create a project to start managing your team</p>
          <button className="create-first-btn gradient-bg" onClick={() => { resetCreateModal(); setShowCreateProjectModal(true); }}>
            Create Your First Project
          </button>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map(project => (
            <div key={project._id} className="project-card">
              <div className="project-header">
                <h2 className="project-title">{project.title}</h2>
                <div className="project-header-actions">
                  {project.projectLead?._id === user?._id && (
                    <button
                      className="add-member-icon"
                      onClick={() => {
                        setSelectedProject(project);
                        setShowAddMemberModal(true);
                      }}
                    >
                      <FiUserPlus size={18} />
                    </button>
                  )}
                  {project.projectLead?._id === user?._id && (
                    <button
                      className="delete-group-btn"
                      title="Delete group"
                      onClick={() => {
                        setProjectToDelete(project);
                        setShowDeleteModal(true);
                      }}
                    >
                      <FiTrash2 size={17} />
                    </button>
                  )}
                </div>
              </div>

              <div className="project-lead">
                <span className="lead-label">Project Lead:</span>
                <span className="lead-name">{project.projectLead.firstName} {project.projectLead.lastName}</span>
              </div>

              <div className="members-section">
                <h3>Team Members ({project.members.length})</h3>
                <div className="members-list">
                  {project.members.map(member => (
                    <div key={member.userId._id} className="member-item">
                      <div className="member-info">
                        <div className="member-avatar">
                          {member.userId.firstName?.charAt(0)}{member.userId.lastName?.charAt(0)}
                        </div>
                        <div className="member-details">
                          <span className="member-name">
                            {member.userId.firstName} {member.userId.lastName}
                          </span>
                          <span className={`member-status ${member.status.replace(' ', '-')}`}>
                            {member.status}
                          </span>
                        </div>
                      </div>

                      {project.projectLead?._id === user?._id && (
                        <div className="member-dropdown">
                          <button
                            className="dropdown-trigger"
                            onClick={() => setActiveDropdown(
                              activeDropdown === member.userId._id ? null : member.userId._id
                            )}
                          >
                            <FiMoreVertical size={18} />
                          </button>

                          {activeDropdown === member.userId._id && (
                            <div className="dropdown-menu">
                              {member.status === 'member' ? (
                                <button
                                  onClick={() => handleUpdateMemberStatus(
                                    project._id,
                                    member.userId._id,
                                    'project lead'
                                  )}
                                >
                                  Promote to Lead
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleUpdateMemberStatus(
                                    project._id,
                                    member.userId._id,
                                    'member'
                                  )}
                                >
                                  Demote to Member
                                </button>
                              )}
                              <button
                                className="danger"
                                onClick={() => handleRemoveMember(project._id, member.userId._id)}
                              >
                                <FiUserMinus size={16} />
                                Remove
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Create Project Modal (2-step) ── */}
      {showCreateProjectModal && (
        <div className="modal-overlay" onClick={resetCreateModal}>
          <div className="modal-content modal-lg create-team-modal" onClick={e => e.stopPropagation()}>
            {/* Step indicators */}
            <div className="create-steps">
              <div className={`step-dot ${createStep >= 1 ? 'active' : ''}`}>
                <span>1</span>
              </div>
              <div className={`step-line ${createStep >= 2 ? 'active' : ''}`} />
              <div className={`step-dot ${createStep >= 2 ? 'active' : ''}`}>
                <span>2</span>
              </div>
            </div>

            <div className="modal-header">
              {createStep === 2 && (
                <button className="back-btn" onClick={() => setCreateStep(1)}>
                  <FiArrowLeft size={18} />
                </button>
              )}
              <h2>
                {createStep === 1 ? 'Create a Project' : `Add Members to "${projectTitle}"`}
              </h2>
              <button className="modal-close" onClick={resetCreateModal}>
                <FiX size={24} />
              </button>
            </div>

            {/* ── Step 1: Project Title ── */}
            {createStep === 1 && (
              <>
                <div className="form-group">
                  <label>Project Title</label>
                  <input
                    type="text"
                    placeholder="Enter project title..."
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    className="form-input"
                    onKeyPress={(e) => { if (e.key === 'Enter') handleNextStep(); }}
                    autoFocus
                  />
                </div>
                <div className="modal-footer">
                  <button className="btn-secondary" onClick={resetCreateModal}>Cancel</button>
                  <button className="btn-primary gradient-bg" onClick={handleNextStep}>
                    Next: Add Members
                  </button>
                </div>
              </>
            )}

            {/* ── Step 2: Add Members ── */}
            {createStep === 2 && (
              <>
                <div className="step2-body">
                  {/* Search */}
                  <div className="search-container">
                    <FiSearch className="search-icon" />
                    <input
                      type="text"
                      placeholder="Search by name or email..."
                      value={memberSearchQuery}
                      onChange={(e) => handleMemberSearch(e.target.value)}
                      className="search-input"
                      autoFocus
                    />
                  </div>

                  {/* Search results */}
                  {(memberSearching || memberSearchResults.length > 0 || (memberSearchQuery.length >= 2 && !memberSearching)) && (
                    <div className="search-results member-search-results">
                      {memberSearching ? (
                        <p className="searching-text">Searching...</p>
                      ) : memberSearchResults.length === 0 ? (
                        <p className="no-results">No users found</p>
                      ) : (
                        memberSearchResults.map(u => (
                          <div key={u._id} className="search-result-item">
                            <div className="result-avatar">
                              {u.firstName?.charAt(0)}{u.lastName?.charAt(0)}
                            </div>
                            <div className="result-info">
                              <span className="result-name">{u.firstName} {u.lastName}</span>
                              <span className="result-email">{u.email}</span>
                            </div>
                            <button className="add-btn" onClick={() => handleStageMember(u)}>
                              <FiPlus size={14} /> Add
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* Staged members */}
                  {pendingMembers.length > 0 && (
                    <div className="pending-members">
                      <p className="pending-label">
                        <FiUsers size={14} />
                        Team members ({pendingMembers.length})
                      </p>
                      <div className="pending-list">
                        {pendingMembers.map(m => (
                          <div key={m._id} className="pending-chip">
                            <div className="chip-avatar">
                              {m.firstName?.charAt(0)}{m.lastName?.charAt(0)}
                            </div>
                            <span className="chip-name">{m.firstName} {m.lastName}</span>
                            <button
                              className="chip-remove"
                              onClick={() => handleUnstageMember(m._id)}
                              title="Remove"
                            >
                              <FiX size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {pendingMembers.length === 0 && (
                    <div className="no-members-hint">
                      <FiUsers size={32} />
                      <p>Search and add at least one team member</p>
                      <span>A group chat will be created automatically</span>
                    </div>
                  )}
                </div>

                <div className="modal-footer">
                  <button className="btn-secondary" onClick={() => setCreateStep(1)}>Back</button>
                  <button
                    className={`btn-primary gradient-bg create-team-btn ${pendingMembers.length === 0 ? 'disabled' : ''}`}
                    onClick={handleCreateTeam}
                    disabled={pendingMembers.length === 0 || creatingProject}
                  >
                    {creatingProject ? (
                      <span className="btn-loading">Creating...</span>
                    ) : (
                      <>
                        <FiCheck size={16} />
                        Create Team
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ── Add Member to existing project Modal ── */}
      {showAddMemberModal && selectedProject && (
        <div className="modal-overlay" onClick={() => setShowAddMemberModal(false)}>
          <div className="modal-content modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Team Member to {selectedProject.title}</h2>
              <button className="modal-close" onClick={() => setShowAddMemberModal(false)}>
                <FiX size={24} />
              </button>
            </div>

            <div className="form-group">
              <label>Member Role</label>
              <select
                value={memberStatus}
                onChange={(e) => setMemberStatus(e.target.value)}
                className="form-select"
              >
                <option value="member">Member</option>
                <option value="project lead">Project Lead</option>
              </select>
            </div>

            <div className="search-container">
              <FiSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search by name or email..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="search-input"
              />
            </div>

            <div className="search-results">
              {searching ? (
                <p className="searching-text">Searching...</p>
              ) : searchResults.length === 0 && searchQuery.length >= 2 ? (
                <p className="no-results">No users found</p>
              ) : (
                searchResults.map(u => (
                  <div key={u._id} className="search-result-item">
                    <div className="result-avatar">
                      {u.firstName?.charAt(0)}{u.lastName?.charAt(0)}
                    </div>
                    <div className="result-info">
                      <span className="result-name">{u.firstName} {u.lastName}</span>
                      <span className="result-email">{u.email}</span>
                    </div>
                    <button className="add-btn" onClick={() => handleAddMember(u._id)}>
                      Add
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
      {showDeleteModal && projectToDelete && (
        <div className="modal-overlay" onClick={() => { setShowDeleteModal(false); setProjectToDelete(null); }}>
          <div className="modal-content delete-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Delete Group</h2>
              <button className="modal-close" onClick={() => { setShowDeleteModal(false); setProjectToDelete(null); }}><FiX size={24}/></button>
            </div>
            <div className="delete-modal-body">
              <div className="delete-icon-wrap"><FiTrash2 size={36}/></div>
              <p>Are you sure you want to delete <strong>&ldquo;{projectToDelete.title}&rdquo;</strong>?</p>
              <p className="delete-warning">This will permanently remove the group, all its members, and all chat messages. This cannot be undone.</p>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => { setShowDeleteModal(false); setProjectToDelete(null); }}>Cancel</button>
              <button className="btn-danger" onClick={handleDeleteProject} disabled={deleting}>
                <FiTrash2 size={15}/>{deleting ? 'Deleting...' : 'Delete Group'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Team;