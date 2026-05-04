import axios from 'axios'

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api',
  withCredentials: true,
})

// Attach token to every request
api.interceptors.request.use(config => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token')
    if (token) config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let refreshing = false
let queue: any[] = []

// Auto-refresh on 401
api.interceptors.response.use(
  r => r,
  async error => {
    const orig = error.config
    if (error.response?.status === 401 && !orig._retry) {
      if (refreshing) {
        return new Promise((res, rej) => queue.push({ res, rej })).then(token => {
          orig.headers.Authorization = `Bearer ${token}`
          return api(orig)
        })
      }
      orig._retry = true
      refreshing = true
      try {
        const { data } = await api.post('/auth/refresh')
        const token = data.data.accessToken
        localStorage.setItem('token', token)
        queue.forEach(q => q.res(token))
        queue = []
        orig.headers.Authorization = `Bearer ${token}`
        return api(orig)
      } catch {
        queue.forEach(q => q.rej(error))
        queue = []
        localStorage.removeItem('token')
        window.location.href = '/auth/login'
      } finally {
        refreshing = false
      }
    }
    return Promise.reject(error)
  }
)
