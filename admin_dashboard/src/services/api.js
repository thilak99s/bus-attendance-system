import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const apiService = {
  getBuses: () => api.get('/bus'),
  getBusById: (id) => api.get(`/bus/${id}`),
  createBus: (data) => api.post('/bus', data),
  generateQR: (busId) => api.post('/bus/generate-qr', { bus_id: busId }),
  updateBus: (id, data) => api.put(`/bus/${id}`, data),
  deleteBus: (id) => api.delete(`/bus/${id}`),

  getLogs: () => api.get('/logs'),
  getLogsByDate: (date) => api.get('/logs/date', { params: { date } }),
  getLogsByBusId: (busId) => api.get(`/logs/bus/${busId}`),
  recordScan: (data) => api.post('/logs/scan', data),

  login: (username, password) => 
    api.post('/auth/login', { username, password }),
  register: (data) => api.post('/auth/register', data),
};

export default api;
