export interface User {
  id: number
  email: string
  username: string
  first_name: string
  last_name: string
  avatar_url?: string
  bio?: string
  is_verified: boolean
  is_online: boolean
  last_seen: string
  created_at: string
  updated_at: string
}

export interface LoginRequest {
  email: string
  password: string
  remember_me?: boolean
}

export interface LoginResponse {
  user: User
  accessToken: string
  refreshToken: string
  requiresTwoFactor?: boolean
  twoFactorToken?: string
}

export interface RegisterRequest {
  email: string
  username: string
  password: string
  first_name: string
  last_name: string
}

export interface Session {
  id: string
  user_agent: string
  ip_address: string
  last_activity: string
  is_current: boolean
}

export interface TwoFactorSetup {
  qrCodeUrl: string
  secret: string
  backupCodes: string[]
}
