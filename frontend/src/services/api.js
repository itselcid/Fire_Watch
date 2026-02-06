import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email, password) => api.post('/login', { email, password }),
  register: (username, email, password) => api.post('/users/', { username, email, password }),
};

export const userAPI = {
  getMe: () => api.get('/users/me'),
  getOnCall: () => api.get('/users/on-call'),
  toggleOnCall: () => api.patch('/users/me/on-call'),
  getTeam: (search = '') => api.get(`/users/team?search=${encodeURIComponent(search)}`),
  getUser: (id) => api.get(`/users/${id}`),
};

export const messageAPI = {
  send: (receiver_id, content) => api.post('/messages/', { receiver_id, content }),
  getConversations: () => api.get('/messages/conversations'),
  getConversation: (userId) => api.get(`/messages/${userId}`),
  getUnreadCount: () => api.get('/messages/unread/count'),
};

export const incidentAPI = {
  getAll: (params = {}) => {
    const { limit = 50, skip = 0, search = '', status, severity, priority } = params;
    const queryParams = new URLSearchParams({ limit, skip, search });
    if (status) queryParams.append('status', status);
    if (severity) queryParams.append('severity', severity);
    if (priority) queryParams.append('priority', priority);
    return api.get(`/incidents/?${queryParams}`);
  },
  getOne: (id) => api.get(`/incidents/${id}`),
  create: (data) => api.post('/incidents/', data),
  update: (id, data) => api.put(`/incidents/${id}`, data),
  updateStatus: (id, status) => api.patch(`/incidents/${id}/status`, { status }),
  delete: (id) => api.delete(`/incidents/${id}`),
  addNote: (id, content) => api.post(`/incidents/${id}/notes`, { content }),
  getTimeline: (id) => api.get(`/incidents/${id}/timeline`),
  getMetrics: () => api.get('/incidents/metrics'),
  getLeaderboard: (limit = 10) => api.get(`/incidents/leaderboard?limit=${limit}`),
};

export const serviceAPI = {
  getAll: () => api.get('/services/'),
  create: (data) => api.post('/services/', data),
  updateStatus: (id, status) => api.patch(`/services/${id}/status`, { status }),
  delete: (id) => api.delete(`/services/${id}`),
};

export const ackAPI = {
  acknowledge: (incident_id) => api.post('/ack/', { incident_id, dir: 1 }),
  unacknowledge: (incident_id) => api.post('/ack/', { incident_id, dir: 0 }),
};

export default api;
