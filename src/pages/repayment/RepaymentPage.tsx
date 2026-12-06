import { useCallback, useEffect, useRef, useState } from 'react'
import { App, Button, Card, Form, Select, Table } from 'antd'
import type { TableProps } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { searchAccounts } from '../../api/accounts'
import type { AccountSearchQuery } from '../../api/accounts'
import type { AccountStatus, LoanAccountPage, LoanAccountResponse } from '../../api/types'
import CodeTag from '../../components/CodeTag'
import CustomerSelect from '../../components/CustomerSelect'
import { toErrorMessage } from '../../utils/error'
import { formatDate, formatWon } from '../../utils/format'
import { ACCOUNT_STATUS_COLORS } from '../account/accountLabels'
import RepaymentPanel from './RepaymentPanel'

type SearchForm = {
  status: AccountStatus
  customerId?: number | null
}

/** 상환할 수 있는 계좌: 연체 · 정상 (완제는 제외) */
const REPAYABLE_STATUS_OPTIONS: { value: AccountStatus; label: string }[] = [
  { value: 'OVERDUE', label: '연체' },
  { value: 'ACTIVE', label: '정상' },
]

const DEFAULT_PAGE_SIZE = 10
const INITIAL_FORM: SearchForm = { status: 'OVERDUE' }
const INITIAL_QUERY: AccountSearchQuery = { status: 'OVERDUE', page: 1, size: DEFAULT_PAGE_SIZE }

const COLUMNS: TableProps<LoanAccountResponse>['columns'] = [
  { title: '계좌번호', dataIndex: 'accountNo', width: 150, className: 'numeric' },
  { title: '고객', dataIndex: 'customerName', width: 100 },
  { title: '상품', dataIndex: 'productName', ellipsis: true },
  {
    title: '대출잔액',
    dataIndex: 'outstandingBalance',
    width: 140,
    align: 'right',
    className: 'numeric',
    render: (value?: number) => formatWon(value),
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

function RepaymentPage() {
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

  /** 상환 후: 목록만 새로고침 (선택한 계좌의 상환 화면은 유지) */
  const reload = () => {
    setLoading(true)
    request(query)
  }

  const handleSearch = (values: SearchForm) => {
    load({ status: values.status, customerId: values.customerId ?? undefined, page: 1, size: query.size })
  }

  return (
    <div className="screen">
      <Card size="small" title="상환 대상 계좌">
        <Form form={form} layout="inline" initialValues={INITIAL_FORM} onFinish={handleSearch}>
          <Form.Item label="상태" name="status">
            <Select<AccountStatus> className="select-status" options={REPAYABLE_STATUS_OPTIONS} />
          </Form.Item>
          <Form.Item label="고객" name="customerId" className="select-customer">
            <CustomerSelect includeClosed placeholder="전체 고객" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
              조회
            </Button>
          </Form.Item>
        </Form>
        <Table<LoanAccountResponse>
          className="clickable-rows table-under-form"
          size="small"
          bordered
          rowKey="accountId"
          columns={COLUMNS}
          dataSource={result?.content ?? []}
          loading={loading}
          locale={{ emptyText: '해당하는 계좌가 없습니다.' }}
          onRow={(record) => ({ onClick: () => setSelectedId(record.accountId ?? null) })}
          rowClassName={(record) => (record.accountId === selectedId ? 'row-selected' : '')}
          pagination={{
            current: query.page,
            pageSize: query.size,
            total: result?.totalCount ?? 0,
            showTotal: (total) => `총 ${total}건`,
            onChange: (page, size) => load({ ...query, page, size }),
          }}
        />
      </Card>

      {selectedId !== null && <RepaymentPanel key={selectedId} accountId={selectedId} onRepaid={reload} />}
    </div>
  )
}

export default RepaymentPage