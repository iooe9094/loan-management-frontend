import { useEffect, useState } from 'react'
import { App, Button } from 'antd'
import { ClockCircleOutlined } from '@ant-design/icons'
import { fetchMe } from '../api/auth'
import { setActivityHandler } from '../api/client'
import { useAuth } from '../auth/useAuth'

/** 서버 세션 유지 시간 (백엔드 application.yml의 server.servlet.session.timeout과 맞춤) */
const SESSION_TIMEOUT_MS = 30 * 60 * 1000
/** 남은 시간이 이보다 적으면 빨간색으로 경고 */
const WARNING_MS = 5 * 60 * 1000

function toMinuteSecond(milliseconds: number): string {
  const totalSeconds = Math.floor(milliseconds / 1000)
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0')
  const seconds = String(totalSeconds % 60).padStart(2, '0')
  return `${minutes}:${seconds}`
}

function SessionTimer() {
  const { logout } = useAuth()
  const { message } = App.useApp()
  const [expiresAt, setExpiresAt] = useState(() => Date.now() + SESSION_TIMEOUT_MS)
  const [now, setNow] = useState(() => Date.now())
  const [extending, setExtending] = useState(false)

  // API를 호출할 때마다 남은 시간을 30분으로 다시 채움
  useEffect(() => {
    setActivityHandler(() => setExpiresAt(Date.now() + SESSION_TIMEOUT_MS))
    return () => setActivityHandler(null)
  }, [])

  // 1초마다 현재 시각 갱신
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const remaining = Math.max(0, expiresAt - now)

  // 시간이 다 되면 자동 로그아웃 (자리를 비운 사이 고객 정보가 화면에 남지 않게)
  useEffect(() => {
    if (remaining === 0) {
      message.warning('장시간 사용하지 않아 자동으로 로그아웃되었습니다.')
      void logout()
    }
  }, [remaining, logout, message])

  // 연장: 서버에 요청을 한 번 보내면 서버 세션이 연장되고, 위의 activityHandler가 타이머를 다시 채움
  const handleExtend = async () => {
    setExtending(true)
    try {
      await fetchMe()
    } catch {
      // 이미 만료됐으면(401) client.ts가 로그인 화면으로 보냄
    } finally {
      setExtending(false)
    }
  }

  return (
    <span className={remaining <= WARNING_MS ? 'session-timer session-timer-warning' : 'session-timer'}>
      <ClockCircleOutlined /> {toMinuteSecond(remaining)}
      <Button
        size="small"
        type="link"
        className="session-extend"
        loading={extending}
        onClick={() => void handleExtend()}
      >
        연장
      </Button>
    </span>
  )
}

export default SessionTimer