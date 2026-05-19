import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 60_000,
  headers: { 'Content-Type': 'application/json' },
})

// ── Request interceptor ──────────────────────────────────────────────────────
api.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
)

// ── Response interceptor ─────────────────────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const msg =
      error?.response?.data?.detail ||
      error?.response?.data?.message ||
      error?.message ||
      'An unexpected error occurred.'
    return Promise.reject(new Error(msg))
  }
)

// ── API methods ──────────────────────────────────────────────────────────────

export const uploadCSV = (file, onProgress) => {
  const formData = new FormData()
  formData.append('file', file)
  return api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      if (onProgress && e.total) {
        onProgress(Math.round((e.loaded * 100) / e.total))
      }
    },
  })
}

export const getDatasetInfo = (sessionId) => api.get(`/dataset-info/${sessionId}`)

export const getKPIs = (sessionId) => api.get(`/kpis/${sessionId}`)

export const getCharts = (sessionId) => api.get(`/charts/${sessionId}`)

export const getInsights = (sessionId) => api.get(`/insights/${sessionId}`)

export const getReportUrl = (sessionId) => `${BASE_URL}/report/${sessionId}`

export const getHistory = () => api.get('/history')

export default api
