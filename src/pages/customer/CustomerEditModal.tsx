import { useState } from 'react'
import { App, Form, Input, Modal, Typography } from 'antd'
import { ApiError } from '../../api/client'
import { updateCustomer } from '../../api/customers'
import type { CustomerResponse } from '../../api/types'
import { toErrorMessage } from '../../utils/error'

type FormValues = {
  customerName: string
  phone: string
  email?: string
}

type Props = {
  /** 원본 조회로 받은 고객 정보 (마스킹되지 않은 값) */
  customer: CustomerResponse
  onCancel: () => void
  onSaved: () => void
}

function CustomerEditModal({ customer, onCancel, onSaved }: Props) {
  const { message } = App.useApp()
  const [form] = Form.useForm<FormValues>()
  const [saving, setSaving] = useState(false)

  const handleOk = async () => {
    let values: FormValues
    try {
      values = await form.validateFields()
    } catch {
      return
    }
    if (customer.customerId === undefined) {
      return
    }

    setSaving(true)
    try {
      await updateCustomer(customer.customerId, {
        customerName: values.customerName.trim(),
        phone: values.phone.trim(),
        email: values.email?.trim() || undefined,
      })
      message.success('고객 정보를 수정했습니다.')
      onSaved()
    } catch (error) {
      if (error instanceof ApiError && error.fieldErrors.length > 0) {
        // 서버 검증 오류를 해당 입력칸 아래에 표시
        form.setFields(
          error.fieldErrors.map((fieldError) => ({
            name: fieldError.field as keyof FormValues,
            errors: [fieldError.message],
          })),
        )
      } else {
        message.error(toErrorMessage(error))
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open
      title="고객 정보 수정"
      okText="저장"
      cancelText="취소"
      confirmLoading={saving}
      onOk={() => void handleOk()}
      onCancel={onCancel}
    >
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        initialValues={{
          customerName: customer.customerName,
          phone: customer.phone,
          email: customer.email,
        }}
      >
        <Form.Item
          label="고객명"
          name="customerName"
          rules={[{ required: true, whitespace: true, message: '고객명을 입력해 주세요.' }]}
        >
          <Input maxLength={50} />
        </Form.Item>
        <Form.Item
          label="연락처"
          name="phone"
          rules={[{ required: true, whitespace: true, message: '연락처를 입력해 주세요.' }]}
        >
          <Input maxLength={20} />
        </Form.Item>
        <Form.Item label="이메일 (선택)" name="email" rules={[{ type: 'email', message: '이메일 형식이 올바르지 않습니다.' }]}>
          <Input maxLength={100} />
        </Form.Item>
      </Form>
      <Typography.Text type="secondary">실명번호는 수정할 수 없습니다.</Typography.Text>
    </Modal>
  )
}

export default CustomerEditModal