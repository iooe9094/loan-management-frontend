import { useState } from 'react'
import { Form, Input, Modal, Select, Typography } from 'antd'
import { OTHER_REASON, UNMASK_REASONS } from './unmaskReasons'
import type { UnmaskReason } from './unmaskReasons'

type FormValues = {
  reasonType: string
  detail?: string
}

type Props = {
  customerName?: string
  title?: string
  initialReason?: UnmaskReason
  notice?: string
  onCancel: () => void
  /** 성공하면 부모가 창을 닫음, 실패하면 창이 그대로 남음 */
  onSubmit: (reason: string) => Promise<void>
}

function UnmaskModal({
  customerName,
  title = '실명번호 원본 조회',
  initialReason = UNMASK_REASONS[0],
  notice = '원본은 30초 동안만 표시됩니다.',
  onCancel,
  onSubmit,
}: Props) {
  const [form] = Form.useForm<FormValues>()
  const [submitting, setSubmitting] = useState(false)
  const reasonType = Form.useWatch('reasonType', form)
  const detailRequired = reasonType === OTHER_REASON

  const handleOk = async () => {
    let values: FormValues
    try {
      values = await form.validateFields()
    } catch {
      return // 입력 오류는 각 칸 아래에 표시됨
    }

    const detail = values.detail?.trim()
    const reason = detail ? `${values.reasonType} - ${detail}` : values.reasonType

    setSubmitting(true)
    try {
      await onSubmit(reason)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open
      title={title}
      okText="확인"
      cancelText="취소"
      confirmLoading={submitting}
      onOk={() => void handleOk()}
      onCancel={onCancel}
    >
      <Typography.Paragraph type="secondary">
        <strong>{customerName}</strong> 고객의 개인정보 원본을 조회합니다. 조회 사유, 직원 정보, 접속 IP가
        개인정보 접속기록으로 저장됩니다. {notice}
      </Typography.Paragraph>
      <Form form={form} layout="vertical" requiredMark={false} initialValues={{ reasonType: initialReason }}>
        <Form.Item label="조회 사유" name="reasonType" rules={[{ required: true, message: '조회 사유를 선택해 주세요.' }]}>
          <Select options={UNMASK_REASONS.map((reason) => ({ value: reason, label: reason }))} />
        </Form.Item>
        <Form.Item
          label={detailRequired ? '상세 사유 (필수)' : '상세 사유 (선택)'}
          name="detail"
          rules={[{ required: detailRequired, whitespace: true, message: '기타 사유를 입력해 주세요.' }]}
        >
          <Input.TextArea rows={2} maxLength={150} showCount />
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default UnmaskModal