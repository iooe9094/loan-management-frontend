import { useState } from 'react'
import { App, Button, Form, Input, Typography } from 'antd'
import { LockOutlined, UserOutlined } from '@ant-design/icons'
import { ApiError } from '../api/client'
import { useAuth } from '../auth/useAuth'
import { formatDateTime } from '../utils/format'

type LoginForm = {
  loginId: string
  password: string
}

function LoginPage() {
  const { login } = useAuth()
  const { message } = App.useApp()
  const [form] = Form.useForm<LoginForm>()
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleFinish = async (values: LoginForm) => {
    setSubmitting(true)
    setErrorMessage(null)
    try {
      const response = await login(values)
      // 성공하면 업무 화면으로 바뀌므로 이 화면의 상태는 더 바꾸지 않음
      message.info(`직전 접속: ${formatDateTime(response.previousLoginAt) ?? '최초 로그인'}`)
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : '로그인 중 오류가 발생했습니다.')
      // 실패하면 비밀번호 입력칸을 비움
      form.setFieldValue('password', '')
      setSubmitting(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-box">
        <div className="login-title">여신관리시스템</div>
        <div className="login-subtitle">직원 로그인</div>

        <Form form={form} layout="vertical" requiredMark={false} onFinish={handleFinish}>
          <Form.Item
            label="직원 ID"
            name="loginId"
            rules={[{ required: true, message: '직원 ID를 입력해 주세요.' }]}
          >
            <Input prefix={<UserOutlined />} autoComplete="username" autoFocus />
          </Form.Item>
          <Form.Item
            label="비밀번호"
            name="password"
            rules={[{ required: true, message: '비밀번호를 입력해 주세요.' }]}
          >
            <Input.Password prefix={<LockOutlined />} autoComplete="current-password" />
          </Form.Item>

          {errorMessage && (
            <Typography.Paragraph type="danger">{errorMessage}</Typography.Paragraph>
          )}

          <Button type="primary" htmlType="submit" block loading={submitting}>
            로그인
          </Button>
        </Form>

        <div className="login-notice">
          인가된 직원만 사용할 수 있으며, 모든 접속과 개인정보 조회 기록은 저장됩니다.
        </div>
      </div>
    </div>
  )
}

export default LoginPage