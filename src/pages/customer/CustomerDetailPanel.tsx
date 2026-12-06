import { useEffect, useState } from 'react'
import { App, Button, Card, Descriptions, Space, Tag, Typography } from 'antd'
import type { DescriptionsProps } from 'antd'
import { EyeInvisibleOutlined, EyeOutlined } from '@ant-design/icons'
import { unmaskCustomer } from '../../api/customers'
import type { CustomerResponse } from '../../api/types'
import { toErrorMessage } from '../../utils/error'
import { formatDate, formatDateTime } from '../../utils/format'
import CustomerStatusTag from './CustomerStatusTag'
import UnmaskModal from './UnmaskModal'

/** 원본을 보여 주는 시간 */
const UNMASK_SECONDS = 30

type Unmasked = {
  data: CustomerResponse
  expiresAt: number
}

type Props = {
  customer: CustomerResponse
}

function CustomerDetailPanel({ customer }: Props) {
  const { message } = App.useApp()
  const [modalOpen, setModalOpen] = useState(false)
  // 원본은 이 화면의 메모리에만 보관 (저장소에 남기지 않음)
  const [unmasked, setUnmasked] = useState<Unmasked | null>(null)
  const [now, setNow] = useState(() => Date.now())

  // 원본 표시 중: 1초마다 남은 시간 갱신, 시간이 되면 다시 마스킹
  useEffect(() => {
    if (!unmasked) {
      return
    }
    const hide = window.setTimeout(() => setUnmasked(null), unmasked.expiresAt - Date.now())
    const tick = window.setInterval(() => setNow(Date.now()), 1000)
    return () => {
      window.clearTimeout(hide)
      window.clearInterval(tick)
    }
  }, [unmasked])

  const handleUnmask = async (reason: string) => {
    if (customer.customerId === undefined) {
      return
    }
    try {
      const data = await unmaskCustomer(customer.customerId, reason)
      const start = Date.now()
      setNow(start)
      setUnmasked({ data, expiresAt: start + UNMASK_SECONDS * 1000 })
      setModalOpen(false)
      message.success('조회 사유가 개인정보 접속기록에 저장되었습니다.')
    } catch (error) {
      // 실패하면 창을 그대로 두고 오류만 표시 (접속기록 저장 실패 시 서버가 원본도 주지 않음)
      message.error(toErrorMessage(error))
    }
  }

  // 원본 표시 중이면 원본 응답의 값, 아니면 목록의 마스킹된 값
  const shown = unmasked?.data ?? customer
  const remainingSeconds = unmasked ? Math.max(0, Math.ceil((unmasked.expiresAt - now) / 1000)) : 0

  const residentNoView = unmasked ? (
    <Space>
      <Typography.Text type="danger" strong className="numeric">
        {shown.residentNo}
      </Typography.Text>
      <Tag color="red">원본 · {remainingSeconds}초</Tag>
      <Button size="small" icon={<EyeInvisibleOutlined />} onClick={() => setUnmasked(null)}>
        가리기
      </Button>
    </Space>
  ) : (
    <Space>
      <span className="numeric">{customer.residentNo ?? '-'}</span>
      <Button size="small" icon={<EyeOutlined />} onClick={() => setModalOpen(true)}>
        원본 조회
      </Button>
    </Space>
  )

  const items: DescriptionsProps['items'] = [
    { key: 'customerId', label: '고객번호', children: customer.customerId },
    { key: 'customerName', label: '고객명', children: customer.customerName },
    { key: 'status', label: '상태', children: <CustomerStatusTag status={customer.status} /> },
    { key: 'residentNo', label: '실명번호', children: residentNoView, span: 2 },
    { key: 'birthDate', label: '생년월일', children: formatDate(customer.birthDate) ?? '-' },
    { key: 'phone', label: '연락처', children: <span className="numeric">{shown.phone ?? '-'}</span> },
    { key: 'email', label: '이메일', children: shown.email || '-' },
    { key: 'createdAt', label: '등록일시', children: formatDateTime(customer.createdAt) ?? '-' },
    { key: 'updatedAt', label: '수정일시', children: formatDateTime(customer.updatedAt) ?? '-' },
  ]

  return (
    <Card size="small" title="고객 상세">
      <Descriptions size="small" bordered column={3} items={items} />
      {modalOpen && (
        <UnmaskModal
          customerName={customer.customerName}
          onCancel={() => setModalOpen(false)}
          onSubmit={handleUnmask}
        />
      )}
    </Card>
  )
}

export default CustomerDetailPanel