import { useState } from 'react'
import { App, Form, Input, Modal, Typography } from 'antd'
import {
  approveApplication,
  cancelApplication,
  rejectApplication,
  startReview,
} from '../../api/applications'
import { ApiError } from '../../api/client'
import type { LoanApplicationResponse } from '../../api/types'
import AmountInput from '../../components/AmountInput'
import { toErrorMessage } from '../../utils/error'
import { formatWon } from '../../utils/format'
import { applyFieldErrors } from '../../utils/formErrors'
import { CONFLICT_CODES, REVIEW_ACTIONS } from './applicationLabels'
import type { ReviewAction } from './applicationLabels'

type FormValues = {
  comment?: string
  reason?: string
  approvedAmount?: number
}

type Props = {
  action: ReviewAction
  application: LoanApplicationResponse
  onCancel: () => void
  /** 처리 결과 (상태 충돌로 최신 상태를 다시 받아야 하면 null) */
  onDone: (updated: LoanApplicationResponse | null) => void
}

function ReviewActionModal({ action, application, onCancel, onDone }: Props) {
  const { message } = App.useApp()
  const [form] = Form.useForm<FormValues>()
  const [saving, setSaving] = useState(false)
  const config = REVIEW_ACTIONS[action]
  const needsReason = action === 'reject' || action === 'cancel'
  const requestedAmount = application.requestedAmount ?? 0

  const submit = (id: number, values: FormValues): Promise<LoanApplicationResponse> => {
    const comment = values.comment?.trim() || undefined
    switch (action) {
      case 'review':
        return startReview(id, comment)
      case 'approve':
        return approveApplication(id, { approvedAmount: values.approvedAmount ?? 0, comment })
      case 'reject':
        return rejectApplication(id, (values.reason ?? '').trim())
      case 'cancel':
        return cancelApplication(id, (values.reason ?? '').trim())
    }
  }

  const handleOk = async () => {
    let values: FormValues
    try {
      values = await form.validateFields()
    } catch {
      return
    }
    if (application.applicationId === undefined) {
      return
    }

    setSaving(true)
    try {
      const updated = await submit(application.applicationId, values)
      message.success(config.success)
      onDone(updated)
    } catch (error) {
      if (error instanceof ApiError && CONFLICT_CODES.includes(error.code)) {
        // 다른 직원이 먼저 처리함 → 알리고 최신 상태로 다시 조회
        message.warning(error.message)
        onDone(null)
        return
      }
      if (applyFieldErrors(form, error)) {
        return
      }
      if (error instanceof ApiError && error.code === 'APPROVED_AMOUNT_EXCEEDED') {
        form.setFields([{ name: 'approvedAmount', errors: [error.message] }])
        return
      }
      message.error(toErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open
      title={`${config.title} - 신청번호 ${application.applicationId ?? ''}`}
      okText={config.okText}
      cancelText="닫기"
      okButtonProps={{ danger: config.danger }}
      confirmLoading={saving}
      onOk={() => void handleOk()}
      onCancel={onCancel}
    >
      <Typography.Paragraph type="secondary">
        {application.customerName} · {application.productName} · 신청금액 {formatWon(requestedAmount)}
        <br />
        {config.description}
      </Typography.Paragraph>

      <Form form={form} layout="vertical" initialValues={{ approvedAmount: requestedAmount }}>
        {action === 'approve' && (
          <Form.Item
            label="승인금액"
            name="approvedAmount"
            rules={[
              { required: true, message: '승인금액을 입력해 주세요.' },
              { type: 'number', min: 1, message: '승인금액은 0보다 커야 합니다.' },
              { type: 'number', max: requestedAmount, message: '승인금액은 신청금액을 초과할 수 없습니다.' },
            ]}
          >
            <AmountInput />
          </Form.Item>
        )}

        {needsReason ? (
          <Form.Item
            label="사유"
            name="reason"
            rules={[{ required: true, whitespace: true, message: '사유를 입력해 주세요.' }]}
          >
            <Input.TextArea rows={3} maxLength={500} showCount />
          </Form.Item>
        ) : (
          <Form.Item label="의견 (선택)" name="comment">
            <Input.TextArea rows={3} maxLength={500} showCount />
          </Form.Item>
        )}
      </Form>
    </Modal>
  )
}

export default ReviewActionModal