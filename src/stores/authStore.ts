import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User, LoginRequest, LoginResponse, RegisterRequest } from '@/types/auth'
import { authService } from '@/services/auth.service'
import { websocketService } from '@/services/websocket.service'
import toast from 'react-hot-toast'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean

  login: (data: LoginRequest) => Promise<LoginResponse>
  register: (data: RegisterRequest) => Promise<void>
  logout: () => Promise<void>
  logoutAll: () => Promise<void>
  refreshToken: () => Promise<void>
  updateProfile: (data: Partial<User>) => Promise<void>
  setToken: (token: string) => void
  initializeAuth: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: true,

      login: async (data: LoginRequest): Promise<LoginResponse> => {
        try {
          const result = await authService.login(data)

          if (result.requiresTwoFactor) {
            return result
          }

          if (result.accessToken && result.user) {
            set({
              user: result.user,
              token: result.accessToken,
              isAuthenticated: true,
            })

            // Connect WebSocket
            websocketService.connect(result.accessToken)

            toast.success('Login successful!')
          }

          return result
        } catch (error: any) {
          throw error
        }
      },

      register: async (data: RegisterRequest) => {
        try {
          await authService.register(data)
          toast.success('Registration successful! Please login.')
        } catch (error: any) {
          throw error
        }
      },

      logout: async () => {
        try {
          await authService.logout()

          // Disconnect WebSocket
          websocketService.disconnect()

          set({
            user: null,
            token: null,
            isAuthenticated: false,
          })
          toast.success('Logged out successfully')
        } catch (error) {
          set({
            user: null,
            token: null,
            isAuthenticated: false,
          })
          websocketService.disconnect()
        }
      },

      logoutAll: async () => {
        try {
          await authService.logoutAll()

          websocketService.disconnect()

          set({
            user: null,
            token: null,
            isAuthenticated: false,
          })
          toast.success('Logged out from all devices')
        } catch (error: any) {
          throw error
        }
      },

      refreshToken: async () => {
        try {
          const { accessToken } = await authService.refreshToken()
          set({ token: accessToken })
        } catch (error) {
          set({
            user: null,
            token: null,
            isAuthenticated: false,
          })
          throw error
        }
      },

      updateProfile: async (data: Partial<User>) => {
        try {
          const updatedUser = await authService.updateProfile(data)
          set({ user: updatedUser })
          toast.success('Profile updated successfully')
        } catch (error: any) {
          throw error
        }
      },

      setToken: (token: string) => {
        set({ token })
      },

      initializeAuth: async () => {
        const { token } = get()

        if (!token) {
          set({ isLoading: false })
          return
        }

        try {
          const user = await authService.getProfile()
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
          })

          // Connect WebSocket
          websocketService.connect(token)
        } catch (error) {
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
          })
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ token: state.token }),
    }
  )
)
