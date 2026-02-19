import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
})

api.interceptors.request.use((config) => {
  const stored = localStorage.getItem('medicare-auth')
  if (stored) {
    const { state } = JSON.parse(stored)
    if (state?.token) {
      config.headers.Authorization = `Bearer ${state.token}`
    }
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('medicare-auth')
      window.location.href = '/'
    }
    return Promise.reject(err)
  }
)

export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
}

export const patientAPI = {
  create: (data) => api.post('/patients/', data),
  list: () => api.get('/patients/'),
  get: (id) => api.get(`/patients/${id}`),
  update: (id, data) => api.put(`/patients/${id}`, data),
  delete: (id) => api.delete(`/patients/${id}`),
}

export const vitalsAPI = {
  record: (data) => api.post('/vitals/', data),
  getForPatient: (patientId) => api.get(`/vitals/patient/${patientId}`),
}

export const reportAPI = {
  generate: (data) => api.post('/reports/generate', data),
  uploadFile: (formData) => api.post('/reports/upload-report', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  translate: (data) => api.post('/reports/translate', data),
  verify: (reportId, data) => api.post(`/reports/${reportId}/verify`, data),
  getForPatient: (patientId) => api.get(`/reports/patient/${patientId}`),
  get: (id) => api.get(`/reports/${id}`),
}

export const commAPI = {
  sendMessage: (data) => api.post('/communication/message', data),
  getMessages: (patientId) => api.get(`/communication/patient/${patientId}`),
  textToSign: (text) => api.post('/communication/text-to-sign', { text }),
}

export default api