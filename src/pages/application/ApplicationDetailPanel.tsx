import { useEffect, useState } from 'react'
import { App, Button, Card, Descriptions, Space, Table, Typography } from 'antd'
import type { DescriptionsProps, TableProps } from 'antd'
import { getApplicationHistories } from '../../api/applications'
import type { LoanApplicationHistoryResponse, LoanApplicationResponse } from '../../api/types'
import { toErrorMessage } from '../../utils/error'
import { formatDateTime, formatRate, formatWon } from '../../utils/format'
import { ACTIONS_BY_STATUS, REVIEW_ACTIONS } from './applicationLabels'
import type { ReviewAction } from './applicationLabels'
import ApplicationStatusTag from './ApplicationStatusTag'
import ReviewActionModal from './ReviewActionModal'

const HISTORY_COLUMNS: TableProps<LoanApplicationHistoryResponse>['columns'] = [
  {
    title: '처리일시',
    dataIndex: 'changedAt',
    width: 170,
    align: 'center',
    render: (value?: string) => formatDateTime(value) ?? '-',
  },
  {
    title: '상태 변경',
    key: 'status',
    width: 160,
    align: 'center',
    render: (_, history) => `${history.fromStatusName ?? '-'} → ${history.toStatusName ?? '-'}`,
  },
  { title: '사유·의견', dataIndex: 'reason', render: (value?: string) => value || '-' },
  { title: '처리자', dataIndex: 'changedBy', width: 100, align: 'center' },
]

type Props = {
  application: LoanApplicationResponse
  onChanged: (applicationId: number, updated: LoanApplicationResponse | null) => void
}

function ApplicationDetailPanel({ application, onChanged }: Props) {
  const { message } = App.useApp()
  const [histories, setHistories] = useState<LoanApplicationHistoryResponse[]>([])
  const [action, setAction] = useState<ReviewAction | null>(null)

  const applicationId = application.applicationId
  const actions = application.status ? (ACTIONS_BY_STATUS[application.status] ?? []) : []

  // 처리할 때마다(updatedAt이 바뀔 때마다) 이력 다시 조회
  useEffect(() => {
    if (applicationId === undefined) {
      return
    }
    let ignore = false
    getApplicationHistories(applicationId)
      .then((list) => {
        if (!ignore) {
          setHistories(list)
        }
      })
      .catch((error: unknown) => {
        if (!ignore) {
          message.error(toErrorMessage(error))
        }
      })
    return () => {
      ignore = true
    }
  }, [applicationId, application.updatedAt, message])

  const handleDone = (updated: LoanApplicationResponse | null) => {
    setAction(null)
    if (applicationId !== undefined) {
      onChanged(applicationId, updated)
    }
  }

  const items: DescriptionsProps['items'] = [
    {
      key: 'status',
      label: '상태',
      children: <ApplicationStatusTag status={application.status} statusName={application.statusName} />,
    },
    { key: 'createdAt', label: '신청일시', children: formatDateTime(application.createdAt) ?? '-' },
    { key: 'updatedAt', label: '최종 변경', children: formatDateTime(application.updatedAt) ?? '-' },
    {
      key: 'customer',
      label: '고객',
      children: `${application.customerName ?? '-'} (고객번호 ${application.customerId ?? '-'})`,
    },
    { key: 'product', label: '상품', children: application.productName ?? '-' },
    { key: 'method', label: '상환방식', children: application.repaymentMethodName ?? '-' },
    {
      key: 'requestedAmount',
      label: '신청금액',
      children: <span className="numeric">{formatWon(application.requestedAmount)}</span>,
    },
    {
      key: 'approvedAmount',
      label: '승인금액',
      children: <span className="numeric">{formatWon(application.approvedAmount)}</span>,
    },
    { key: 'term', label: '대출기간', children: `${application.termMonths ?? '-'}개월` },
    { key: 'rate', label: '적용금리(연)', children: formatRate(application.appliedRate) },
    {
      key: 'income',
      label: '연소득',
      children: <span className="numeric">{formatWon(application.annualIncome)}</span>,
    },
    { key: 'purpose', label: '자금용도', children: application.loanPurpose ?? '-' },
  ]

  return (
    <Card
      size="small"
      title={`신청 상세 - 신청번호 ${applicationId ?? ''}`}
      extra={
        <Space>
          {actions.map((item) => (
            <Button
              key={item}
              size="small"
              type={item === 'review' || item === 'approve' ? 'primary' : 'default'}
              danger={REVIEW_ACTIONS[item].danger}
              onClick={() => setAction(item)}
            >
              {REVIEW_ACTIONS[item].title}
            </Button>
          ))}
        </Space>
      }
    >
      <Descriptions size="small" bordered column={3} items={items} />

      <Typography.Title level={5} className="section-title">
        처리 이력
      </Typography.Title>
      <Table<LoanApplicationHistoryResponse>
        size="small"
        bordered
        rowKey="historyId"
        columns={HISTORY_COLUMNS}
        dataSource={histories}
        pagination={false}
      />

      {action && (
        <ReviewActionModal
          action={action}
          application={application}
          onCancel={() => setAction(null)}
          onDone={handleDone}
        />
      )}
    </Card>
  )
}

export default ApplicationDetailPanel