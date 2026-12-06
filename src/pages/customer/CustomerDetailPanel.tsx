import { useEffect, useState } from 'react'
import { App, Button, Card, Descriptions, Space, Tag, Typography } from 'antd'
import type { DescriptionsProps } from 'antd'
import { EditOutlined, EyeInvisibleOutlined, EyeOutlined, StopOutlined } from '@ant-design/icons'
import { closeCustomer, unmaskCustomer } from '../../api/customers'
import type { CustomerResponse } from '../../api/types'
import { toErrorMessage } from '../../utils/error'
import { formatDate, formatDateTime } from '../../utils/format'
import CustomerEditModal from './CustomerEditModal'
import CustomerStatusTag from './CustomerStatusTag'
import UnmaskModal from './UnmaskModal'

/** 원본을 보여 주는 시간 */
const UNMASK_SECONDS = 30

type Unmasked = {
  data: CustomerResponse
  expiresAt: number
}

/** 열려 있는 창: 원본 조회 / 수정용 원본 조회 / 수정 폼 */
type OpenModal = 'unmask' | 'unmask-for-edit' | 'edit' | null

type Props = {
  customer: CustomerResponse
  /** 수정·해지 후 목록 새로고침 */
  onChanged: () => void
}

function CustomerDetailPanel({ customer, onChanged }: Props) {
  const { message, modal } = App.useApp()
  const [openModal, setOpenModal] = useState<OpenModal>(null)
  // 원본은 이 화면의 메모리에만 보관 (저장소에 남기지 않음)
  const [unmasked, setUnmasked] = useState<Unmasked | null>(null)
  const [editTarget, setEditTarget] = useState<CustomerResponse | null>(null)
  const [now, setNow] = useState(() => Date.now())

  const closed = customer.status === 'CLOSED'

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

  /** 원본 조회 (보기용 / 수정용 공통) */
  const requestUnmask = async (reason: string): Promise<CustomerResponse | null> => {
    if (customer.customerId === undefined) {
      return null
    }
    try {
      const data = await unmaskCustomer(customer.customerId, reason)
      message.success('조회 사유가 개인정보 접속기록에 저장되었습니다.')
      return data
    } catch (error) {
      // 접속기록 저장에 실패하면 서버가 원본도 주지 않음 → 창은 그대로 두고 오류 표시
      message.error(toErrorMessage(error))
      return null
    }
  }

  const handleUnmaskForView = async (reason: string) => {
    const data = await requestUnmask(reason)
    if (data) {
      const start = Date.now()
      setNow(start)
      setUnmasked({ data, expiresAt: start + UNMASK_SECONDS * 1000 })
      setOpenModal(null)
    }
  }

  const handleUnmaskForEdit = async (reason: string) => {
    const data = await requestUnmask(reason)
    if (data) {
      setEditTarget(data)
      setOpenModal('edit')
    }
  }

  const closeEdit = () => {
    // 수정 폼에 채웠던 원본도 함께 버림
    setEditTarget(null)
    setOpenModal(null)
  }

  const handleSaved = () => {
    closeEdit()
    setUnmasked(null)
    onChanged()
  }

  const handleClose = () => {
    modal.confirm({
      title: '고객 해지',
      content: `${customer.customerName ?? ''} 고객을 해지합니다. 해지한 고객은 화면에서 되돌릴 수 없습니다.`,
      okText: '해지',
      okButtonProps: { danger: true },
      cancelText: '취소',
      onOk: async () => {
        if (customer.customerId === undefined) {
          return
        }
        try {
          await closeCustomer(customer.customerId)
          message.success('고객을 해지했습니다.')
          setUnmasked(null)
          onChanged()
        } catch (error) {
          message.error(toErrorMessage(error))
        }
      },
    })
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
      <Button size="small" icon={<EyeOutlined />} onClick={() => setOpenModal('unmask')}>
        원본 조회
      </Button>
    </Space>
  )

  const items: DescriptionsProps['items'] = [
    { key: 'customerId', label: '고객번호', children: customer.customerId },
    { key: 'customerName', label: '고객명', children: shown.customerName },
    { key: 'status', label: '상태', children: <CustomerStatusTag status={customer.status} /> },
    { key: 'residentNo', label: '실명번호', children: residentNoView, span: 2 },
    { key: 'birthDate', label: '생년월일', children: formatDate(customer.birthDate) ?? '-' },
    { key: 'phone', label: '연락처', children: <span className="numeric">{shown.phone ?? '-'}</span> },
    { key: 'email', label: '이메일', children: shown.email || '-' },
    { key: 'createdAt', label: '등록일시', children: formatDateTime(customer.createdAt) ?? '-' },
    { key: 'updatedAt', label: '수정일시', children: formatDateTime(customer.updatedAt) ?? '-' },
  ]

  return (
    <Card
      size="small"
      title="고객 상세"
      extra={
        <Space>
          <Button
            size="small"
            icon={<EditOutlined />}
            disabled={closed}
            onClick={() => setOpenModal('unmask-for-edit')}
          >
            정보 수정
          </Button>
          <Button size="small" danger icon={<StopOutlined />} disabled={closed} onClick={handleClose}>
            해지
          </Button>
        </Space>
      }
    >
      <Descriptions size="small" bordered column={3} items={items} />

      {openModal === 'unmask' && (
        <UnmaskModal
          customerName={customer.customerName}
          onCancel={() => setOpenModal(null)}
          onSubmit={handleUnmaskForView}
        />
      )}
      {openModal === 'unmask-for-edit' && (
        <UnmaskModal
          customerName={customer.customerName}
          title="고객 정보 수정 - 원본 확인"
          initialReason="고객 정보 변경"
          notice="확인한 원본으로 수정 화면이 열립니다."
          onCancel={() => setOpenModal(null)}
          onSubmit={handleUnmaskForEdit}
        />
      )}
      {openModal === 'edit' && editTarget && (
        <CustomerEditModal customer={editTarget} onCancel={closeEdit} onSaved={handleSaved} />
      )}
    </Card>
  )
}

export default CustomerDetailPanel