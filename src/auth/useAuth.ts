import { useContext } from 'react'
import { AuthContext } from './AuthContext'
import type { AuthState } from './AuthContext'

/** 화면에서 로그인 상태 꺼내 쓰기: const { staff, logout } = useAuth() */
export function useAuth(): AuthState {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth는 AuthProvider 안에서만 사용할 수 있습니다.')
  }
  return context
}