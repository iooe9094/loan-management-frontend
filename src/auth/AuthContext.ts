import { createContext } from 'react'
import type { LoginRequest, LoginResponse, StaffResponse } from '../api/types'

export type AuthState = {
  /** 로그인한 직원 (로그인 안 했으면 null) */
  staff: StaffResponse | null
  login: (request: LoginRequest) => Promise<LoginResponse>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)