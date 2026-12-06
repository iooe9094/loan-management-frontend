import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Spin } from 'antd'
import * as authApi from '../api/auth'
import { setUnauthorizedHandler } from '../api/client'
import type { LoginRequest, StaffResponse } from '../api/types'
import { AuthContext } from './AuthContext'

type Props = {
  children: ReactNode
}

function AuthProvider({ children }: Props) {
  const [staff, setStaff] = useState<StaffResponse | null>(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    // 어느 화면에서든 세션 만료(401)가 오면 로그인 화면으로
    setUnauthorizedHandler(() => setStaff(null))

    // 새로고침해도 로그인 유지: 세션 쿠키가 살아 있으면 직원 정보를 다시 받음
    authApi
      .fetchMe()
      .then(setStaff)
      .catch(() => setStaff(null))
      .finally(() => setChecking(false))
  }, [])

  const login = useCallback(async (request: LoginRequest) => {
    const response = await authApi.login(request)
    setStaff(await authApi.fetchMe())
    return response
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      // 서버 응답과 관계없이 화면은 로그아웃 처리 (세션이 이미 만료된 경우 등)
    } finally {
      setStaff(null)
    }
  }, [])

  const value = useMemo(() => ({ staff, login, logout }), [staff, login, logout])

  // 로그인 여부를 확인하는 동안 로그인 화면이 잠깐 보였다 사라지는 깜빡임 방지
  if (checking) {
    return (
      <div className="app-loading">
        <Spin size="large" />
      </div>
    )
  }

  return <AuthContext value={value}>{children}</AuthContext>
}

export default AuthProvider