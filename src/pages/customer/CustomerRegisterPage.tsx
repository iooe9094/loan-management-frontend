import { useState } from 'react'
import { App, Button, Card, Form, Input, Result, Typography } from 'antd'
import { UserAddOutlined } from '@ant-design/icons'
import { ApiError } from '../../api/client'
import { registerCustomer } from '../../api/customers'
import ResidentNoInput from '../../components/ResidentNoInput'
import { toErrorMessage } from '../../utils/error'
import { applyFieldErrors } from '../../utils/formErrors'
import { RESIDENT_NO_PATTERN } from '../../utils/residentNo'

type FormValues = {
  customerName: string
  residentNo: string
  phone: string
  email?: string
}

type Registered = {
  customerId: number
  customerName: string
}

/** 실명번호 칸 아래에 표시할 서버 오류 */
const RESIDENT_NO_ERROR_CODES = ['INVALID_RESIDENT_NO', 'DUPLICATE_RESIDENT_NO']

function CustomerRegisterPage() {
  const { message } = App.useApp()
  const [form] = Form.useForm<FormValues>()
  const [saving, setSaving] = useState(false)
  const [registered, setRegistered] = useState<Registered | null>(null)

  const handleFinish = async (values: FormValues) => {
    setSaving(true)
    try {
      const customerName = values.customerName.trim()
      const customerId = await registerCustomer({
        customerName,
        residentNo: values.residentNo,
        phone: values.phone.trim(),
        email: values.email?.trim() || undefined,
      })
      // 등록이 끝나면 입력값(실명번호 포함)을 바로 비움
      form.resetFields()
      setRegistered({ customerId, customerName })
    } catch (error) {
      if (applyFieldErrors(form, error)) {
        return
      }
      if (error instanceof ApiError && RESIDENT_NO_ERROR_CODES.includes(error.code)) {
        form.setFields([{ name: 'residentNo', errors: [error.message] }])
        return
      }
      message.error(toErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  if (registered) {
    return (
      <Card size="small">
        <Result
          status="success"
          title="고객을 등록했습니다."
          subTitle={`고객번호 ${registered.customerId} · ${registered.customerName} (고객 조회 [1100] 화면에서 확인할 수 있습니다)`}
          extra={
            <Button type="primary" onClick={() => setRegistered(null)}>
              새 고객 등록
            </Button>
          }
        />
      </Card>
    )
  }

  return (
    <div className="screen">
      <Card size="small" title="고객 등록">
        <Form
          form={form}
          layout="vertical"
          className="form-narrow"
          onFinish={(values: FormValues) => void handleFinish(values)}
        >
          <Form.Item
            label="고객명"
            name="customerName"
            rules={[{ required: true, whitespace: true, message: '고객명을 입력해 주세요.' }]}
          >
            <Input maxLength={50} />
          </Form.Item>
          <Form.Item
            label="실명번호"
            name="residentNo"
            extra="암호화되어 저장되며, 이후 화면에는 마스킹된 값만 표시됩니다."
            rules={[
              { required: true, message: '실명번호를 입력해 주세요.' },
              { pattern: RESIDENT_NO_PATTERN, message: '숫자 13자리를 입력해 주세요.' },
            ]}
          >
            <ResidentNoInput />
          </Form.Item>
          <Form.Item
            label="연락처"
            name="phone"
            rules={[{ required: true, whitespace: true, message: '연락처를 입력해 주세요.' }]}
          >
            <Input maxLength={20} placeholder="010-1234-5678" />
          </Form.Item>
          <Form.Item
            label="이메일 (선택)"
            name="email"
            rules={[{ type: 'email', message: '이메일 형식이 올바르지 않습니다.' }]}
          >
            <Input maxLength={100} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" icon={<UserAddOutlined />} loading={saving}>
              등록
            </Button>
          </Form.Item>
        </Form>
        <Typography.Text type="secondary">생년월일은 실명번호로 자동 계산됩니다.</Typography.Text>
      </Card>
    </div>
  )
}

export default CustomerRegisterPage