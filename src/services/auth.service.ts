import api from '@/lib/api'
import {
  User,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  Session,
  TwoFactorSetup
} from '@/types/auth'

export const authService = {
  // Authentication
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post('/auth/login', data)
    return response.data
  },

  register: async (data: RegisterRequest): Promise<{ user: User; message: string }> => {
    const response = await api.post('/auth/register', data)
    return response.data
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout')
  },

  logoutAll: async (): Promise<void> => {
    await api.post('/auth/logout-all')
  },

  refreshToken: async (): Promise<{ accessToken: string }> => {
    const response = await api.post('/auth/refresh')
    return response.data
  },

  // Profile
  getProfile: async (): Promise<User> => {
    const response = await api.get('/auth/me')
    return response.data
  },

  getUserProfile: async (): Promise<User> => {
    const response = await api.get('/auth/profile')
    return response.data
  },

  updateProfile: async (data: Partial<User>): Promise<User> => {
    const response = await api.patch('/auth/profile', data)
    return response.data
  },

  // Sessions
  getSessions: async (): Promise<Session[]> => {
    const response = await api.get('/auth/sessions')
    return response.data
  },

  // Two-Factor Authentication
  generate2FA: async (): Promise<TwoFactorSetup> => {
    const response = await api.post('/auth/2fa/generate')
    return response.data
  },

  enable2FA: async (secret: string, token: string): Promise<{ message: string }> => {
    const response = await api.post('/auth/2fa/enable', { secret, token })
    return response.data
  },

  disable2FA: async (password: string): Promise<{ message: string }> => {
    const response = await api.post('/auth/2fa/disable', { password })
    return response.data
  },
}
