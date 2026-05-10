import axios from 'axios'
import { useAuthStore } from '@/store'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auto-logout on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      useAuthStore.getState().logout()
    }
    return Promise.reject(err)
  }
)

// ── Auth ──────────────────────────────────────────────────
export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/api/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/api/auth/login', data),
  me: () => api.get('/api/auth/me'),
}

// ── Sessions ──────────────────────────────────────────────
export const sessionsApi = {
  create: (data: any) => api.post('/api/sessions/', data),
  list: () => api.get('/api/sessions/'),
  get: (id: string) => api.get(`/api/sessions/${id}`),
}

// ── Analytics ─────────────────────────────────────────────
export const analyticsApi = {
  summary: () => api.get('/api/analytics/summary'),
}

// ── Admin ─────────────────────────────────────────────────
export const adminApi = {
  stats: () => api.get('/api/admin/stats'),
  users: () => api.get('/api/admin/users'),
  sessions: () => api.get('/api/admin/sessions'),
}
