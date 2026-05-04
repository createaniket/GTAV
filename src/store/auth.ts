import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api } from '@/lib/api'
import toast from 'react-hot-toast'

export type UserRole = 'ADMIN' | 'MANAGER' | 'EMPLOYEE'

export interface User {
  id: string; email: string; username: string; fullName: string
  role: UserRole; avatarUrl?: string; bio?: string; isOnline: boolean
}

interface AuthState {
  user: User | null
  token: string | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (data: any) => Promise<void>
  logout: () => Promise<void>
  loadUser: () => Promise<void>
  setUser: (u: User) => void
}

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null, token: null, loading: false,

      login: async (email, password) => {
        set({ loading: true })
        try {
          const { data } = await api.post('/auth/login', { email, password })
          const { user, accessToken } = data.data
          localStorage.setItem('token', accessToken)
          api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`
          set({ user, token: accessToken })
          toast.success(`Welcome back, ${user.fullName.split(' ')[0]}!`)
        } catch (e: any) {
          toast.error(e?.response?.data?.error || 'Login failed')
          throw e
        } finally { set({ loading: false }) }
      },

      register: async (formData) => {
        set({ loading: true })
        try {
          await api.post('/auth/register', formData)
          toast.success('Account created! Please log in.')
        } catch (e: any) {
          toast.error(e?.response?.data?.error || 'Registration failed')
          throw e
        } finally { set({ loading: false }) }
      },

      logout: async () => {
        try { await api.post('/auth/logout') } catch {}
        localStorage.removeItem('token')
        set({ user: null, token: null })
        window.location.href = '/auth/login'
      },

      loadUser: async () => {
        const token = localStorage.getItem('token') || get().token
        if (!token) return
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`
        try {
          const { data } = await api.get('/auth/me')
          set({ user: data.data, token })
        } catch {
          localStorage.removeItem('token')
          set({ user: null, token: null })
        }
      },

      setUser: (u) => set({ user: u }),
    }),
    { name: 'fw-auth', partialize: s => ({ user: s.user, token: s.token }) }
  )
)
