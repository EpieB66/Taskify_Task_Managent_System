import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FiSearch, FiFilter, FiEdit2, FiUserPlus, FiX,
  FiChevronDown, FiCalendar, FiUsers, FiLock, FiArrowLeft, FiCheck,
} from "react-icons/fi";
import { taskAPI, projectAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { format } from "date-fns";
import "./style/Tasks.css";

const Tasks = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [filters, setFilters] = useState({ status: "all", priority: "all", sort: "recent" });
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);

  // Edit modal
  const [editingTask, setEditingTask] = useState(null);
  const [editForm, setEditForm] = useState({ description: "", dueDate: "" });

  // Assign flow — 3 states: null | "groups" | "members"
  const [assigningTaskId, setAssigningTaskId] = useState(null);
  const [assignStep, setAssignStep] = useState(null); // "groups" | "members"
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [assignLoading, setAssignLoading] = useState(false);

  useEffect(() => { fetchTasks(); }, [filters]);

  const fetchTasks = async () => {
    try {
      const params = {};
      if (filters.status !== "all") params.status = filters.status;
      if (filters.priority !== "all") params.priority = filters.priority;
      params.sort = filters.sort;
      const res = await taskAPI.getAll(params);
      setTasks(res.data);
    } catch { toast.error("Failed to fetch tasks"); }
    finally { setLoading(false); }
  };

  // ── Edit handlers ──────────────────────────────────────────────────────────
  const handleEditClick = (task) => {
    setEditingTask(task);
    setEditForm({ description: task.description, dueDate: format(new Date(task.dueDate), "yyyy-MM-dd") });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await taskAPI.update(editingTask._id, editForm);
      toast.success("Task updated successfully");
      setEditingTask(null);
      fetchTasks();
    } catch { toast.error("Failed to update task"); }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await taskAPI.update(taskId, { status: newStatus });
      toast.success("Status updated");
      fetchTasks();
    } catch { toast.error("Failed to update status"); }
  };

  // ── Assign flow ────────────────────────────────────────────────────────────
  const openAssignModal = async (taskId) => {
    setAssignLoading(true);
    setAssigningTaskId(taskId);
    setSelectedProject(null);
    try {
      const res = await projectAPI.getAll();
      setProjects(res.data || []);
      setAssignStep("groups");
    } catch { toast.error("Failed to load projects"); setAssigningTaskId(null); }
    finally { setAssignLoading(false); }
  };

  const closeAssignModal = () => {
    setAssigningTaskId(null);
    setAssignStep(null);
    setSelectedProject(null);
  };

  // Check if current user is project lead in a given project
  const isProjectLead = (project) => {
    if (!project || !user) return false;
    // Check projectLead field
    if (project.projectLead?._id === user._id || project.projectLead === user._id) return true;
    // Also check inside members array with status "project lead"
    return project.members?.some(
      (m) => (m.userId?._id === user._id || m.userId === user._id) && m.status === "project lead"
    );
  };

  const handleSelectGroup = (project) => {
    if (!isProjectLead(project)) {
      toast.error("Only project leads can assign tasks in this group.");
      return;
    }
    setSelectedProject(project);
    setAssignStep("members");
  };

  const handleAssignToMember = async (memberId) => {
    try {
      const task = tasks.find((t) => t._id === assigningTaskId);
      const currentAssigned = task.assignedTo.map((a) => a._id);
      if (currentAssigned.includes(memberId)) {
        await taskAPI.assign(assigningTaskId, currentAssigned.filter((id) => id !== memberId), selectedProject?.id);
      } else {
        await taskAPI.assign(assigningTaskId, [...currentAssigned, memberId], selectedProject?.id);
      }
      toast.success("Assignment updated");
      fetchTasks();
      closeAssignModal();
    } catch { toast.error("Failed to assign task"); }
  };

  // ── Helpers ────────────────────────────────────────────────────────────────
  const filteredTasks = tasks.filter(
    (task) =>
      task.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status) => {
    if (status === "DONE") return "status-done";
    if (status === "IN PROGRESS") return "status-progress";
    return "status-todo";
  };

  const getInitials = (firstName, lastName) =>
    `${firstName?.charAt(0) || ""}${lastName?.charAt(0) || ""}`.toUpperCase();

  if (loading) return (
    <div className="tasks-loading">
      <div className="loading-spinner"></div>
      <p>Loading tasks...</p>
    </div>
  );

  return (
    <div className="tasks-page">
      <div className="page-header">
        <h1 className="page-title">Tasks</h1>
        <p className="page-subtitle">Manage and track your tasks</p>
      </div>

      {/* Toolbar */}
      <div className="tasks-toolbar">
        <div className="search-bar">
          <FiSearch className="search-icon" />
          <input type="text" placeholder="Search tasks..." value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)} className="search-input" />
        </div>
        <div className="filter-container">
          <button className="filter-btn" onClick={() => setShowFilterDropdown(!showFilterDropdown)}>
            <FiFilter size={18} /><span>Filter</span><FiChevronDown size={16} />
          </button>
          {showFilterDropdown && (
            <div className="filter-dropdown">
              <div className="filter-group">
                <label>Status</label>
                <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
                  <option value="all">All</option>
                  <option value="TO DO">To Do</option>
                  <option value="IN PROGRESS">In Progress</option>
                </select>
              </div>
              <div className="filter-group">
                <label>Priority</label>
                <select value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })}>
                  <option value="all">All</option>
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>
              </div>
              <div className="filter-group">
                <label>Sort By</label>
                <select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}>
                  <option value="recent">Most Recent</option>
                  <option value="dueDate">Due Date</option>
                  <option value="priority">Priority</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tasks Grid */}
      {filteredTasks.length === 0 ? (
        <div className="no-tasks"><p>No tasks found</p></div>
      ) : (
        <div className="tasks-grid">
          {filteredTasks.map((task) => (
            <div key={task._id} className="task-card">
              <div className="task-header">
                <select value={task.status} onChange={(e) => handleStatusChange(task._id, e.target.value)}
                  className={`status-select ${getStatusColor(task.status)}`}>
                  <option value="TO DO">TO DO</option>
                  <option value="IN PROGRESS">IN PROGRESS</option>
                  <option value="DONE">DONE</option>
                </select>
                <span className={`priority-badge ${task.priority.toLowerCase()}`}>{task.priority}</span>
              </div>

              <h3 className="task-summary">{task.summary}</h3>
              <p className="task-description">{task.description}</p>

              <div className="task-dates">
                <div className="date-item"><FiCalendar size={14} /><span>Start: {format(new Date(task.startDate), "MMM dd")}</span></div>
                <div className="date-item"><FiCalendar size={14} /><span>Due: {format(new Date(task.dueDate), "MMM dd")}</span></div>
              </div>

              {task.assignedTo.length > 0 && (
                <div className="task-assignees">
                  {task.assignedTo.slice(0, 3).map((u) => (
                    <div key={u._id} className="assignee-avatar" title={`${u.firstName} ${u.lastName}`}>
                      {getInitials(u.firstName, u.lastName)}
                    </div>
                  ))}
                  {task.assignedTo.length > 3 && <div className="assignee-more">+{task.assignedTo.length - 3}</div>}
                </div>
              )}

              <div className="task-actions">
                <button className="action-btn" onClick={() => handleEditClick(task)}>
                  <FiEdit2 size={16} /><span>Edit</span>
                </button>
                <button className="action-btn" onClick={() => openAssignModal(task._id)}>
                  <FiUserPlus size={16} /><span>Assign</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Edit Modal ───────────────────────────────────────────────────────── */}
      {editingTask && (
        <div className="modal-overlay" onClick={() => setEditingTask(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Task</h2>
              <button className="modal-close" onClick={() => setEditingTask(null)}><FiX size={24} /></button>
            </div>
            <form onSubmit={handleEditSubmit}>
              <div className="form-group">
                <label>Description</label>
                <textarea value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  rows={4} className="form-textarea" />
              </div>
              <div className="form-group">
                <label>Due Date</label>
                <input type="date" value={editForm.dueDate}
                  onChange={(e) => setEditForm({ ...editForm, dueDate: e.target.value })}
                  className="form-input" />
              </div>
              <button type="submit" className="submit-btn gradient-bg">Save Changes</button>
            </form>
          </div>
        </div>
      )}

      {/* ── Assign Modal — Step 1: Choose Group ─────────────────────────────── */}
      {assignStep === "groups" && (
        <div className="modal-overlay" onClick={closeAssignModal}>
          <div className="modal-content assign-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <FiUsers size={20} className="modal-title-icon" />
                <h2>Select a Group</h2>
              </div>
              <button className="modal-close" onClick={closeAssignModal}><FiX size={24} /></button>
            </div>
            <p className="modal-hint">Choose the project group to assign this task from.</p>

            {assignLoading ? (
              <div className="assign-loading"><div className="loading-spinner"></div></div>
            ) : projects.length === 0 ? (
              <div className="assign-empty">
                <FiUsers size={40} />
                <p>You are not part of any project yet.</p>
              </div>
            ) : (
              <div className="groups-list">
                {projects.map((project) => {
                  const lead = isProjectLead(project);
                  return (
                    <div
                      key={project._id}
                      className={`group-item ${!lead ? "group-item--locked" : ""}`}
                      onClick={() => handleSelectGroup(project)}
                    >
                      <div className="group-avatar">
                        {project.title?.charAt(0).toUpperCase()}
                      </div>
                      <div className="group-info">
                        <span className="group-name">{project.title}</span>
                        <span className="group-meta">
                          {project.members?.length || 0} member{project.members?.length !== 1 ? "s" : ""}
                        </span>
                      </div>
                      <div className="group-role">
                        {lead ? (
                          <span className="role-badge role-lead">Project Lead</span>
                        ) : (
                          <span className="role-badge role-member">
                            <FiLock size={11} /> Member
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Assign Modal — Step 2: Choose Member ────────────────────────────── */}
      {assignStep === "members" && selectedProject && (
        <div className="modal-overlay" onClick={closeAssignModal}>
          <div className="modal-content assign-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <button className="back-btn" onClick={() => { setAssignStep("groups"); setSelectedProject(null); }}>
                  <FiArrowLeft size={18} />
                </button>
                <h2>Assign to Member</h2>
              </div>
              <button className="modal-close" onClick={closeAssignModal}><FiX size={24} /></button>
            </div>

            <div className="assign-project-label">
              <FiUsers size={14} />
              <span>{selectedProject.title}</span>
            </div>

            {selectedProject.members?.length === 0 ? (
              <div className="assign-empty">
                <FiUsers size={40} />
                <p>No members in this project yet.</p>
              </div>
            ) : (
              <div className="members-list">
                {selectedProject.members.map((member) => {
                  const memberUser = member.userId;
                  if (!memberUser) return null;
                  const task = tasks.find((t) => t._id === assigningTaskId);
                  const isAssigned = task?.assignedTo.some((a) => a._id === memberUser._id);

                  return (
                    <div
                      key={memberUser._id}
                      className={`member-assign-item ${isAssigned ? "member-assign-item--assigned" : ""}`}
                      onClick={() => handleAssignToMember(memberUser._id)}
                    >
                      <div className="member-assign-avatar">
                        {getInitials(memberUser.firstName, memberUser.lastName)}
                      </div>
                      <div className="member-assign-info">
                        <span className="member-assign-name">
                          {memberUser.firstName} {memberUser.lastName}
                        </span>
                        <span className="member-assign-role">{member.status}</span>
                      </div>
                      {isAssigned && (
                        <div className="member-assigned-check">
                          <FiCheck size={14} />
                          <span>Assigned</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;