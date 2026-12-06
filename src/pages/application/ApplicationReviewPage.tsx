import { useCallback, useEffect, useRef, useState } from 'react'
import { App, Button, Card, Form, Select, Table } from 'antd'
import type { TableProps } from 'antd'
import { ReloadOutlined, SearchOutlined } from '@ant-design/icons'
import { getApplication, searchApplications } from '../../api/applications'
import type { ApplicationSearchQuery } from '../../api/applications'
import type { LoanApplicationPage, LoanApplicationResponse } from '../../api/types'
import CustomerSelect from '../../components/CustomerSelect'
import { toErrorMessage } from '../../utils/error'
import { formatDateTime, formatRate, formatWon } from '../../utils/format'
import { STATUS_FILTER_OPTIONS } from './applicationLabels'
import type { StatusFilter } from './applicationLabels'
import ApplicationDetailPanel from './ApplicationDetailPanel'
import ApplicationStatusTag from './ApplicationStatusTag'

type SearchForm = {
  status: StatusFilter
  customerId?: number | null
}

const DEFAULT_PAGE_SIZE = 10
/** 처음에는 심사를 기다리는 "접수" 상태만 */
const INITIAL_FORM: SearchForm = { status: 'RECEIVED' }
const INITIAL_QUERY: ApplicationSearchQuery = { status: 'RECEIVED', page: 1, size: DEFAULT_PAGE_SIZE }

const COLUMNS: TableProps<LoanApplicationResponse>['columns'] = [
  { title: '신청번호', dataIndex: 'applicationId', width: 90, align: 'center' },
  { title: '고객', dataIndex: 'customerName', width: 100 },
  { title: '상품', dataIndex: 'productName', ellipsis: true },
  {
    title: '신청금액',
    dataIndex: 'requestedAmount',
    width: 140,
    align: 'right',
    className: 'numeric',
    render: (value?: number) => formatWon(value),
  },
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
  {
    title: '금리',
    dataIndex: 'appliedRate',
    width: 80,
    align: 'right',
    render: (value?: number) => formatRate(value),
  },
  {
    title: '상태',
    key: 'status',
    width: 90,
    align: 'center',
    render: (_, application) => (
      <ApplicationStatusTag status={application.status} statusName={application.statusName} />
    ),
  },
  {
    title: '신청일시',
    dataIndex: 'createdAt',
    width: 170,
    align: 'center',
    render: (value?: string) => formatDateTime(value) ?? '-',
  },
]

function ApplicationReviewPage() {
  const { message } = App.useApp()
  const [form] = Form.useForm<SearchForm>()
  const [query, setQuery] = useState<ApplicationSearchQuery>(INITIAL_QUERY)
  const [result, setResult] = useState<LoanApplicationPage | null>(null)
  const [loading, setLoading] = useState(true)
  // 선택한 신청은 목록과 따로 보관 → 처리 후 목록에서 빠져도 상세는 계속 표시
  const [selected, setSelected] = useState<LoanApplicationResponse | null>(null)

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

  const load = (next: ApplicationSearchQuery) => {
    setQuery(next)
    setLoading(true)
    setSelected(null)
    request(next)
  }

  const reload = () => {
    setLoading(true)
    request(query)
  }

  const handleSearch = (values: SearchForm) => {
    load({
      status: values.status === 'ALL' ? undefined : values.status,
      customerId: values.customerId ?? undefined,
      page: 1,
      size: query.size,
    })
  }

  const handleReset = () => {
    form.resetFields()
    load({ ...INITIAL_QUERY, size: query.size })
  }

  const handlePageChange = (page: number, size: number) => {
    load({ ...query, page: size === query.size ? page : 1, size })
  }

  /** 처리 후: 목록 새로고침 + 상세는 처리 결과로 (충돌이면 서버에서 최신 상태를 다시 받음) */
  const handleChanged = (applicationId: number, updated: LoanApplicationResponse | null) => {
    reload()
    if (updated) {
      setSelected(updated)
      return
    }
    getApplication(applicationId)
      .then(setSelected)
      .catch((error: unknown) => message.error(toErrorMessage(error)))
  }

  return (
    <div className="screen">
      <Card size="small" title="검색 조건">
        <Form form={form} layout="inline" initialValues={INITIAL_FORM} onFinish={handleSearch}>
          <Form.Item label="상태" name="status">
            <Select<StatusFilter> className="select-status" options={STATUS_FILTER_OPTIONS} />
          </Form.Item>
          <Form.Item label="고객" name="customerId" className="select-customer">
            <CustomerSelect includeClosed placeholder="전체 고객" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
              조회
            </Button>
          </Form.Item>
          <Form.Item>
            <Button icon={<ReloadOutlined />} onClick={handleReset}>
              초기화
            </Button>
          </Form.Item>
        </Form>
      </Card>

      <Card size="small" title="신청 목록">
        <Table<LoanApplicationResponse>
          className="clickable-rows"
          size="small"
          bordered
          rowKey="applicationId"
          columns={COLUMNS}
          dataSource={result?.content ?? []}
          loading={loading}
          onRow={(record) => ({ onClick: () => setSelected(record) })}
          rowClassName={(record) =>
            record.applicationId === selected?.applicationId ? 'row-selected' : ''
          }
          pagination={{
            current: query.page,
            pageSize: query.size,
            total: result?.totalCount ?? 0,
            showSizeChanger: true,
            pageSizeOptions: [10, 20, 50],
            showTotal: (total) => `총 ${total.toLocaleString()}건`,
            onChange: handlePageChange,
          }}
        />
      </Card>

      {selected && (
        <ApplicationDetailPanel key={selected.applicationId} application={selected} onChanged={handleChanged} />
      )}
    </div>
  )
}

export default ApplicationReviewPage