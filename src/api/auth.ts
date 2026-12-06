import { api } from './client'
import type { LoginRequest, LoginResponse, StaffResponse } from './types'

/**
 * 로그인: 성공하면 서버가 새 세션을 발급하고 CSRF 토큰을 폐기함
 * → 다음 POST 요청 때 client.ts가 새 토큰을 자동으로 받음
 */
export function login(request: LoginRequest): Promise<LoginResponse> {
  return api.post<LoginResponse>('/api/auth/login', request)
}

/** 현재 로그인한 직원 (로그인 안 했으면 401) */
export function fetchMe(): Promise<StaffResponse> {
  return api.get<StaffResponse>('/api/auth/me')
}

/** 로그아웃: 서버 세션·CSRF 토큰 폐기 (204) */
export function logout(): Promise<void> {
  return api.post<void>('/api/auth/logout')
}