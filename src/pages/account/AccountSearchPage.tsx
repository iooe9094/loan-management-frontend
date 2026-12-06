import { useCallback, useEffect, useRef, useState } from 'react'
import { App, Button, Card, Form, Select, Table } from 'antd'
import type { TableProps } from 'antd'
import { ReloadOutlined, SearchOutlined } from '@ant-design/icons'
import { searchAccounts } from '../../api/accounts'
import type { AccountSearchQuery } from '../../api/accounts'
import type { LoanAccountPage, LoanAccountResponse } from '../../api/types'
import CodeTag from '../../components/CodeTag'
import CustomerSelect from '../../components/CustomerSelect'
import { toErrorMessage } from '../../utils/error'
import { formatDate, formatRate, formatWon } from '../../utils/format'
import { ACCOUNT_STATUS_COLORS, ACCOUNT_STATUS_FILTER_OPTIONS } from './accountLabels'
import type { AccountStatusFilter } from './accountLabels'
import AccountDetailPanel from './AccountDetailPanel'

type SearchForm = {
  status: AccountStatusFilter
  customerId?: number | null
}

const DEFAULT_PAGE_SIZE = 10
const INITIAL_FORM: SearchForm = { status: 'ALL' }
const INITIAL_QUERY: AccountSearchQuery = { page: 1, size: DEFAULT_PAGE_SIZE }

const COLUMNS: TableProps<LoanAccountResponse>['columns'] = [
  { title: '계좌번호', dataIndex: 'accountNo', width: 150, className: 'numeric' },
  { title: '고객', dataIndex: 'customerName', width: 100 },
  { title: '상품', dataIndex: 'productName', ellipsis: true },
  {
    title: '대출원금',
    dataIndex: 'principalAmount',
    width: 140,
    align: 'right',
    className: 'numeric',
    render: (value?: number) => formatWon(value),
  },
  {
    title: '대출잔액',
    dataIndex: 'outstandingBalance',
    width: 140,
    align: 'right',
    className: 'numeric',
    render: (value?: number) => formatWon(value),
  },
  {
    title: '금리',
    dataIndex: 'interestRate',
    width: 80,
    align: 'right',
    render: (value?: number) => formatRate(value),
  },
  {
    title: '실행일',
    dataIndex: 'executionDate',
    width: 110,
    align: 'center',
    render: (value?: string) => formatDate(value) ?? '-',
  },
  {
    title: '만기일',
    dataIndex: 'maturityDate',
    width: 110,
    align: 'center',
    render: (value?: string) => formatDate(value) ?? '-',
  },
  {
    title: '상태',
    key: 'status',
    width: 80,
    align: 'center',
    render: (_, account) => (
      <CodeTag code={account.status} name={account.statusName} colors={ACCOUNT_STATUS_COLORS} />
    ),
  },
]

function AccountSearchPage() {
  const { message } = App.useApp()
  const [form] = Form.useForm<SearchForm>()
  const [query, setQuery] = useState<AccountSearchQuery>(INITIAL_QUERY)
  const [result, setResult] = useState<LoanAccountPage | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedId, setSelectedId] = useState<number | null>(null)

  const requestSeq = useRef(0)

  const request = useCallback(
    (next: AccountSearchQuery) => {
      const seq = ++requestSeq.current
      searchAccounts(next)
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

  const load = (next: AccountSearchQuery) => {
    setQuery(next)
    setLoading(true)
    setSelectedId(null)
    request(next)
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

  return (
    <div className="screen">
      <Card size="small" title="검색 조건">
        <Form form={form} layout="inline" initialValues={INITIAL_FORM} onFinish={handleSearch}>
          <Form.Item label="상태" name="status">
            <Select<AccountStatusFilter> className="select-status" options={ACCOUNT_STATUS_FILTER_OPTIONS} />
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

      <Card size="small" title="계좌 목록">
        <Table<LoanAccountResponse>
          className="clickable-rows"
          size="small"
          bordered
          rowKey="accountId"
          columns={COLUMNS}
          dataSource={result?.content ?? []}
          loading={loading}
          onRow={(record) => ({ onClick: () => setSelectedId(record.accountId ?? null) })}
          rowClassName={(record) => (record.accountId === selectedId ? 'row-selected' : '')}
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

      {selectedId !== null && <AccountDetailPanel key={selectedId} accountId={selectedId} />}
    </div>
  )
}

export default AccountSearchPage