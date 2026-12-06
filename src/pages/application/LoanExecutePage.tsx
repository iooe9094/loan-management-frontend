import { useCallback, useEffect, useRef, useState } from 'react'
import { App, Button, Card, Descriptions, Table, Typography } from 'antd'
import type { TableProps } from 'antd'
import { CheckCircleFilled, ThunderboltOutlined } from '@ant-design/icons'
import { executeLoan } from '../../api/accounts'
import { searchApplications } from '../../api/applications'
import type { ApplicationSearchQuery } from '../../api/applications'
import { ApiError } from '../../api/client'
import type { LoanAccountDetailResponse, LoanApplicationPage, LoanApplicationResponse } from '../../api/types'
import { useBusinessDate } from '../../stores/businessDate'
import { toErrorMessage } from '../../utils/error'
import { formatDate, formatDateTime, formatRate, formatWon } from '../../utils/format'
import AccountDetailView from '../account/AccountDetailView'

const DEFAULT_PAGE_SIZE = 10
/** 실행 대기 = 승인된 신청 */
const INITIAL_QUERY: ApplicationSearchQuery = { status: 'APPROVED', page: 1, size: DEFAULT_PAGE_SIZE }

const COLUMNS: TableProps<LoanApplicationResponse>['columns'] = [
  { title: '신청번호', dataIndex: 'applicationId', width: 90, align: 'center' },
  { title: '고객', dataIndex: 'customerName', width: 100 },
  { title: '상품', dataIndex: 'productName', ellipsis: true },
  {
    title: '승인금액',
    dataIndex: 'approvedAmount',
    width: 140,
    align: 'right',
    className: 'numeric',
    render: (value?: number) => formatWon(value),
  },
  {
    title: '기간',
    dataIndex: 'termMonths',
    width: 80,
    align: 'center',
    render: (value?: number) => (value ? `${value}개월` : '-'),
  },
  { title: '금리', dataIndex: 'appliedRate', width: 80, align: 'right', render: (value?: number) => formatRate(value) },
  { title: '상환방식', dataIndex: 'repaymentMethodName', width: 110, align: 'center' },
  {
    title: '승인일시',
    dataIndex: 'updatedAt',
    width: 170,
    align: 'center',
    render: (value?: string) => formatDateTime(value) ?? '-',
  },
]

function LoanExecutePage() {
  const { message, modal } = App.useApp()
  const businessDate = useBusinessDate()
  const [query, setQuery] = useState<ApplicationSearchQuery>(INITIAL_QUERY)
  const [result, setResult] = useState<LoanApplicationPage | null>(null)
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<LoanApplicationResponse | null>(null)
  const [executed, setExecuted] = useState<LoanAccountDetailResponse | null>(null)

  const requestSeq = useRef(0)

  const request = useCallback(
    (next: ApplicationSearchQuery) => {
      const seq = ++requestSeq.current
      searchApplications(next)
        .then((page) => {
          if (seq === requestSeq.current) {
            setResult(page)
          }
        })
        .catch((error: unknown) => {
          if (seq === requestSeq.current) {
            message.error(toErrorMessage(error))
          }
        })
        .finally(() => {
          if (seq === requestSeq.current) {
            setLoading(false)
          }
        })
    },
    [message],
  )

  useEffect(() => {
    request(INITIAL_QUERY)
  }, [request])

  const reload = (next: ApplicationSearchQuery = query) => {
    setQuery(next)
    setLoading(true)
    request(next)
  }

  const handleExecute = (application: LoanApplicationResponse) => {
    const applicationId = application.applicationId
    if (applicationId === undefined) {
      return
    }
    modal.confirm({
      title: '대출 실행',
      content: (
        <>
          <p>
            {application.customerName} · {application.productName} · 승인금액{' '}
            <strong>{formatWon(application.approvedAmount)}</strong>
          </p>
          <p>
            현재 영업일 <strong>{formatDate(businessDate?.businessDate) ?? '-'}</strong>에 실행합니다. 실행하면 계좌가
            개설되고 상환 스케줄이 만들어지며, 되돌릴 수 없습니다.
          </p>
        </>
      ),
      okText: '실행',
      cancelText: '취소',
      onOk: async () => {
        try {
          const detail = await executeLoan(applicationId)
          setExecuted(detail)
          setSelected(null)
          message.success(`대출을 실행했습니다. 계좌번호 ${detail.account?.accountNo ?? ''}`)
          reload()
        } catch (error) {
          if (error instanceof ApiError && error.code === 'APPLICATION_NOT_APPROVED') {
            // 이미 실행됐거나 다른 상태로 바뀜 → 최신 목록으로
            message.warning(error.message)
            setSelected(null)
            reload()
            return
          }
          message.error(toErrorMessage(error))
        }
      },
    })
  }

  return (
    <div className="screen">
      <Card size="small" title="실행 대기 (승인 완료)">
        <Table<LoanApplicationResponse>
          className="clickable-rows"
          size="small"
          bordered
          rowKey="applicationId"
          columns={COLUMNS}
          dataSource={result?.content ?? []}
          loading={loading}
          locale={{ emptyText: '실행을 기다리는 승인 건이 없습니다.' }}
          onRow={(record) => ({ onClick: () => setSelected(record) })}
          rowClassName={(record) => (record.applicationId === selected?.applicationId ? 'row-selected' : '')}
          pagination={{
            current: query.page,
            pageSize: query.size,
            total: result?.totalCount ?? 0,
            showTotal: (total) => `총 ${total}건`,
            onChange: (page, size) => reload({ ...query, page, size }),
          }}
        />
      </Card>

      {selected && (
        <Card
          size="small"
          title={`실행 확인 - 신청번호 ${selected.applicationId ?? ''}`}
          extra={
            <Button type="primary" icon={<ThunderboltOutlined />} onClick={() => handleExecute(selected)}>
              대출 실행
            </Button>
          }
        >
          <Descriptions
            size="small"
            bordered
            column={3}
            items={[
              { key: 'customer', label: '고객', children: `${selected.customerName ?? '-'} (고객번호 ${selected.customerId ?? '-'})` },
              { key: 'product', label: '상품', children: selected.productName ?? '-' },
              { key: 'method', label: '상환방식', children: selected.repaymentMethodName ?? '-' },
              { key: 'approved', label: '승인금액', children: <strong>{formatWon(selected.approvedAmount)}</strong> },
              { key: 'term', label: '대출기간', children: `${selected.termMonths ?? '-'}개월` },
              { key: 'rate', label: '적용금리(연)', children: formatRate(selected.appliedRate) },
            ]}
          />
        </Card>
      )}

      {executed && (
        <Card size="small" title="실행 결과">
          <Typography.Paragraph>
            <Typography.Text type="success" strong>
              <CheckCircleFilled /> 계좌가 개설되었습니다.
            </Typography.Text>
            <Typography.Text type="secondary"> 계좌 조회 [4100] 화면에서 다시 확인할 수 있습니다.</Typography.Text>
          </Typography.Paragraph>
          <AccountDetailView detail={executed} />
        </Card>
      )}
    </div>
  )
}

export default LoanExecutePage