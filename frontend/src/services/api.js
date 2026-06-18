import axios from 'axios';

// FIX #5: single source of truth for base URL — server runs on 8080, not 4000
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

axios.defaults.baseURL = API_URL;
axios.defaults.headers.common['Content-Type'] = 'application/json';

// Seed the header from storage on cold load
const storedToken = localStorage.getItem('token');
if (storedToken) {
  axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
}

// Request interceptor — always pick up the latest token
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// FIX #8: Response interceptor — expired/invalid token → force logout + redirect
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isExpired = error.response?.data?.expired;
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
      // Redirect to login; avoid redirect loop if already there
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = isExpired ? '/login?reason=expired' : '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ─── Task API ─────────────────────────────────────────────────────────────────
export const taskAPI = {
  getAll:    (params) => axios.get('/api/tasks/tasks', { params }),
  getOne:    (id)     => axios.get(`/api/tasks/${id}`),
  create:    (data)   => axios.post('/api/tasks/create', data),
  update:    (id, data) => axios.put(`/api/tasks/update/${id}`, data),
  delete:    (id)     => axios.delete(`/api/tasks/delete/${id}`),
  assign:    (id, assignedTo, projectId) => axios.put(`/api/tasks/assign/${id}`, { assignedTo, projectId }),
  getByDate: (date)   => axios.get(`/api/tasks/calendar/${date}`),
};

// ─── Team API ─────────────────────────────────────────────────────────────────
export const teamAPI = {
  getCollaborators:  ()            => axios.get('/api/teams/collaborators'),
  addCollaborator:   (userId)      => axios.post('/api/teams/collaborators', { userId }),
  removeCollaborator:(id)          => axios.delete(`/api/teams/collaborators/${id}`),
  assignTask:        (taskId, cId) => axios.post('/api/teams/assign-task', { taskId, collaboratorId: cId }),
};

// ─── Project API ──────────────────────────────────────────────────────────────
export const projectAPI = {
  getAll:       ()                         => axios.get('/api/projects'),
  getOne:       (id)                       => axios.get(`/api/projects/${id}`),
  create:       (data)                     => axios.post('/api/projects', data),
  addMember:    (projectId, userId, status)=> axios.post(`/api/projects/${projectId}/members`, { userId, status }),
  updateMember: (projectId, memberId, status) => axios.put(`/api/projects/${projectId}/members/${memberId}`, { status }),
  removeMember:  (projectId, memberId)      => axios.delete(`/api/projects/${projectId}/members/${memberId}`),
  deleteProject: (projectId)                => axios.delete(`/api/projects/${projectId}`),
};

// ─── User API ─────────────────────────────────────────────────────────────────
export const userAPI = {
  search:             (query)        => axios.get('/api/users/search', { params: { query } }),
  updateProfile:      (data)         => axios.put('/api/users/profile', data),
  updateSettings:     (data)         => axios.put('/api/users/settings', data),
  updateSubscription: (subscription) => axios.put('/api/users/subscription', { subscription }),
  changePassword:     (data)         => axios.put('/api/users/password', data),
};

// ─── Analytics API ────────────────────────────────────────────────────────────
export const analyticsAPI = {
  getDashboard: () => axios.get('/api/analytics/dashboard'),
  getWeekly:    () => axios.get('/api/analytics/weekly'),
  getHistory:   () => axios.get('/api/analytics/history'),
  deleteHistory:(id) => axios.delete(`/api/analytics/history/${id}`),
  clearHistory: () => axios.delete('/api/analytics/history'),
  redoTask:     (id, status) => axios.put(`/api/analytics/history/${id}/redo`, { status }),
};

// ─── Chat API ─────────────────────────────────────────────────────────────────
// FIX: removed undefined `headers` variable that caused a ReferenceError on every chat call
export const chatAPI = {
  // Get all messages (regular + system) for a group chat room
  getGroupMessages: (roomId) => axios.get(`/api/chat/messages/${roomId}`),

  // Send a regular user-typed message to a group chat room
  sendGroupMessage: (roomId, content) =>
    axios.post('/api/chat/messages', { roomId, content }),

  // Legacy aliases kept for any other usages
  getMessages:      (roomId) => axios.get(`/api/chat/messages/${roomId}`),
  sendMessage:      (data)   => axios.post('/api/chat/messages', data),
  markAsRead:       (roomId) => axios.put(`/api/chat/messages/read/${roomId}`),

  getConversations: async () => {
    const res = await axios.get('/api/chat/conversations');
    return {
      conversations: res.data || [],
      count: res.data?.length || 0,
    };
  },
};

// ─── Auth API (forgot / reset password — FIX #6) ─────────────────────────────
export const authAPI = {
  forgotPassword: (email)           => axios.post('/api/auth/forgot-password', { email }),
  resetPassword:  (token, password, confirmPassword) =>
    axios.post(`/api/auth/reset-password/${token}`, { password, confirmPassword }),
};

export const notifAPI = {
  getAll:   () => axios.get('/api/notifications'),
  readAll:  () => axios.put('/api/notifications/read-all'),
  readOne:  (id) => axios.put(`/api/notifications/${id}/read`),
};

// ─── Admin API ─────────────────────────────────────────────────────────────────
export const adminAPI = {
  getStats: () => axios.get('/api/admin/stats'),
  // Users
  getUsers: () => axios.get('/api/admin/users'),
  getUser: (id) => axios.get(`/api/admin/users/${id}`),
  updateUser: (id, data) => axios.put(`/api/admin/users/${id}`, data),
  deleteUser: (id) => axios.delete(`/api/admin/users/${id}`),
  // Tasks
  getTasks: () => axios.get('/api/admin/tasks'),
  getTask: (id) => axios.get(`/api/admin/tasks/${id}`),
  updateTask: (id, data) => axios.put(`/api/admin/tasks/${id}`, data),
  deleteTask: (id) => axios.delete(`/api/admin/tasks/${id}`),
  // Projects
  getProjects: () => axios.get('/api/admin/projects'),
  getProject: (id) => axios.get(`/api/admin/projects/${id}`),
  updateProject: (id, data) => axios.put(`/api/admin/projects/${id}`, data),
  deleteProject: (id) => axios.delete(`/api/admin/projects/${id}`),
  // Messages
  getMessages: () => axios.get('/api/admin/messages'),
  deleteMessage: (id) => axios.delete(`/api/admin/messages/${id}`),
  // Notifications
  getNotifications: () => axios.get('/api/admin/notifications'),
  deleteNotification: (id) => axios.delete(`/api/admin/notifications/${id}`),
  // History
  getHistory: () => axios.get('/api/admin/history'),
  deleteHistory: (id) => axios.delete(`/api/admin/history/${id}`),
};

export default { taskAPI, teamAPI, projectAPI, userAPI, analyticsAPI, chatAPI, authAPI, notifAPI, adminAPI };