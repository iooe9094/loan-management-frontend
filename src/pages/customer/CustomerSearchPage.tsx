import { useCallback, useEffect, useRef, useState } from 'react'
import { App, Button, Card, Form, Input, Segmented, Table, Typography } from 'antd'
import type { TableProps } from 'antd'
import { ReloadOutlined, SearchOutlined } from '@ant-design/icons'
import { searchByResidentNo, searchCustomers } from '../../api/customers'
import type { CustomerSearchQuery } from '../../api/customers'
import type { CustomerPage, CustomerResponse } from '../../api/types'
import ResidentNoInput from '../../components/ResidentNoInput'
import { toErrorMessage } from '../../utils/error'
import { formatDate, formatDateTime } from '../../utils/format'
import { RESIDENT_NO_PATTERN } from '../../utils/residentNo'
import CustomerDetailPanel from './CustomerDetailPanel'
import CustomerStatusTag from './CustomerStatusTag'

type SearchMode = 'basic' | 'residentNo'

type SearchForm = {
  name?: string
  phone?: string
}

type ResidentNoForm = {
  residentNo: string
}

const DEFAULT_PAGE_SIZE = 10
const INITIAL_QUERY: CustomerSearchQuery = { page: 1, size: DEFAULT_PAGE_SIZE }

const SEARCH_MODES = [
  { label: '이름·연락처', value: 'basic' as const },
  { label: '실명번호', value: 'residentNo' as const },
]

const COLUMNS: TableProps<CustomerResponse>['columns'] = [
  { title: '고객번호', dataIndex: 'customerId', width: 90, align: 'center' },
  { title: '고객명', dataIndex: 'customerName', width: 110 },
  { title: '실명번호', dataIndex: 'residentNo', width: 150, className: 'numeric' },
  {
    title: '생년월일',
    dataIndex: 'birthDate',
    width: 110,
    align: 'center',
    render: (value?: string) => formatDate(value) ?? '-',
  },
  { title: '연락처', dataIndex: 'phone', width: 140, className: 'numeric' },
  { title: '이메일', dataIndex: 'email', ellipsis: true, render: (value?: string) => value || '-' },
  {
    title: '상태',
    dataIndex: 'status',
    width: 80,
    align: 'center',
    render: (value?: string) => <CustomerStatusTag status={value} />,
  },
  {
    title: '등록일시',
    dataIndex: 'createdAt',
    width: 170,
    align: 'center',
    render: (value?: string) => formatDateTime(value) ?? '-',
  },
]

function CustomerSearchPage() {
  const { message } = App.useApp()
  const [form] = Form.useForm<SearchForm>()
  const [residentNoForm] = Form.useForm<ResidentNoForm>()
  const [mode, setMode] = useState<SearchMode>('basic')
  const [query, setQuery] = useState<CustomerSearchQuery>(INITIAL_QUERY)
  const [result, setResult] = useState<CustomerPage | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedId, setSelectedId] = useState<number | null>(null)

  // 요청 번호: 늦게 도착한 이전 응답이 최신 결과를 덮어쓰지 않게 마지막 요청의 응답만 반영
  const requestSeq = useRef(0)

  const request = useCallback(
    (next: CustomerSearchQuery) => {
      const seq = ++requestSeq.current
      searchCustomers(next)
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

  // 화면을 처음 열 때 전체 고객 1페이지 조회
  useEffect(() => {
    request(INITIAL_QUERY)
  }, [request])

  /** 새 조건으로 조회 (선택 해제) */
  const load = (next: CustomerSearchQuery) => {
    setQuery(next)
    setLoading(true)
    setSelectedId(null)
    request(next)
  }

  /** 지금 조건 그대로 다시 조회 (선택 유지) → 수정·해지 결과 반영 */
  const reload = () => {
    setLoading(true)
    request(query)
  }

  const handleSearch = (values: SearchForm) => {
    load({
      name: values.name?.trim() || undefined,
      phone: values.phone?.trim() || undefined,
      page: 1,
      size: query.size,
    })
  }

  const handleReset = () => {
    form.resetFields()
    load({ page: 1, size: query.size })
  }

  const handleResidentNoSearch = async (values: ResidentNoForm) => {
    const seq = ++requestSeq.current
    setLoading(true)
    setSelectedId(null)
    // 실명번호를 화면 메모리에 남기지 않도록 바로 비움
    residentNoForm.resetFields()
    try {
      const customer = await searchByResidentNo(values.residentNo)
      if (seq !== requestSeq.current) {
        return
      }
      setQuery({ page: 1, size: query.size })
      setResult({ content: [customer], page: 1, size: query.size, totalCount: 1, totalPages: 1 })
      setSelectedId(customer.customerId ?? null)
    } catch (error) {
      if (seq !== requestSeq.current) {
        return
      }
      setResult({ content: [], page: 1, size: query.size, totalCount: 0, totalPages: 0 })
      message.warning(toErrorMessage(error))
    } finally {
      if (seq === requestSeq.current) {
        setLoading(false)
      }
    }
  }

  const handlePageChange = (page: number, size: number) => {
    // 한 페이지 건수를 바꾸면 1페이지부터 다시
    load({ ...query, page: size === query.size ? page : 1, size })
  }

  const selected = result?.content?.find((customer) => customer.customerId === selectedId)

  return (
    <div className="screen">
      <Card
        size="small"
        title="검색 조건"
        extra={<Segmented<SearchMode> size="small" options={SEARCH_MODES} value={mode} onChange={setMode} />}
      >
        {mode === 'basic' ? (
          <Form form={form} layout="inline" onFinish={handleSearch}>
            <Form.Item label="고객명" name="name">
              <Input allowClear maxLength={50} />
            </Form.Item>
            <Form.Item label="연락처" name="phone">
              <Input allowClear maxLength={20} />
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
        ) : (
          <Form
            form={residentNoForm}
            layout="inline"
            onFinish={(values: ResidentNoForm) => void handleResidentNoSearch(values)}
          >
            <Form.Item
              label="실명번호"
              name="residentNo"
              rules={[
                { required: true, message: '실명번호를 입력해 주세요.' },
                { pattern: RESIDENT_NO_PATTERN, message: '숫자 13자리를 입력해 주세요.' },
              ]}
            >
              <ResidentNoInput />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
                조회
              </Button>
            </Form.Item>
            <Form.Item>
              <Typography.Text type="secondary">
                실명번호는 주소(URL)에 남지 않도록 요청 본문으로 전송됩니다.
              </Typography.Text>
            </Form.Item>
          </Form>
        )}
      </Card>

      <Card size="small" title="고객 목록">
        <Table<CustomerResponse>
          className="clickable-rows"
          size="small"
          bordered
          rowKey="customerId"
          columns={COLUMNS}
          dataSource={result?.content ?? []}
          loading={loading}
          onRow={(record) => ({
            onClick: () => setSelectedId(record.customerId ?? null),
          })}
          rowClassName={(record) => (record.customerId === selectedId ? 'row-selected' : '')}
          pagination={{
            current: query.page,
            pageSize: query.size,
            total: result?.totalCount ?? 0,
            showSizeChanger: true,
            pageSizeOptions: [10, 20, 50],
            showTotal: (total) => `총 ${total.toLocaleString()}명`,
            onChange: handlePageChange,
          }}
        />
      </Card>

      {/* key: 다른 고객을 선택하면 상세 패널을 새로 만들어 원본 표시 상태가 남지 않게 함 */}
      {selected && <CustomerDetailPanel key={selected.customerId} customer={selected} onChanged={reload} />}
    </div>
  )
}

export default CustomerSearchPage