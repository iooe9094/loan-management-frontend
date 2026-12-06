import { useEffect } from 'react'
import { Button, Layout, Tag } from 'antd'
import { LogoutOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { useAuth } from '../auth/useAuth'
import { refreshBusinessDate, useBusinessDate } from '../stores/businessDate'
import SessionTimer from './SessionTimer'

function AppHeader() {
  const { staff, logout } = useAuth()
  const businessDate = useBusinessDate()

  useEffect(() => {
    refreshBusinessDate().catch(() => {
      // 조회에 실패하면 헤더에 '-'로 표시 (다른 업무 화면은 계속 사용 가능)
    })
  }, [])

  const businessDateText = businessDate?.businessDate
    ? dayjs(businessDate.businessDate).format('YYYY-MM-DD (ddd)')
    : '-'
  const loginTimeText = staff?.lastLoginAt ? dayjs(staff.lastLoginAt).format('HH:mm') : '-'

  return (
    <Layout.Header className="app-header">
      <span className="app-title">여신관리시스템</span>
      <div className="app-header-right">
        <span className="business-date">
          영업일 <strong>{businessDateText}</strong>
          {businessDate?.weekend && (
            <Tag color="orange" className="business-date-tag">
              주말
            </Tag>
          )}
        </span>
        <span>
          {staff?.staffName} ({staff?.loginId})
        </span>
        <span className="header-muted">접속 {loginTimeText}</span>
        <SessionTimer />
        <Button size="small" icon={<LogoutOutlined />} onClick={() => void logout()}>
          로그아웃
        </Button>
      </div>
    </Layout.Header>
  )
}

export default AppHeader