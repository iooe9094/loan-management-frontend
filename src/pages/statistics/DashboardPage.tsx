import { useEffect, useState } from 'react'
import { App, Button, Card, Col, Row, Spin, Statistic, Table, Tag, Typography } from 'antd'
import type { TableProps } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  getCustomerStatistics,
  getDashboardSummary,
  getMonthlyTrend,
  getProductStatistics,
} from '../../api/statistics'
import type {
  CustomerLoanRow,
  CustomerLoanStatisticsResponse,
  DashboardSummaryResponse,
  MonthlyTrendResponse,
  ProductStatisticsResponse,
  ProductStatisticsRow,
} from '../../api/types'
import { useBusinessDate } from '../../stores/businessDate'
import { toErrorMessage } from '../../utils/error'
import { formatDate, formatRate, formatWon } from '../../utils/format'
import { CHART_COLORS, toMillions, tooltipCount, tooltipWon } from './statisticsFormat'

type DashboardData = {
  summary: DashboardSummaryResponse
  products: ProductStatisticsResponse
  customers: CustomerLoanStatisticsResponse
  monthly: MonthlyTrendResponse
}

/** 잔액 상위 고객 수 */
const TOP_CUSTOMERS = 10

const won = (value?: number) => formatWon(value)
const rate = (value?: number) => formatRate(value)

const PRODUCT_COLUMNS: TableProps<ProductStatisticsRow>['columns'] = [
  {
    title: '상품',
    key: 'product',
    ellipsis: true,
    render: (_, row) => `${row.productName ?? '-'} (${row.productCode ?? ''})`,
  },
  { title: '판매상태', dataIndex: 'productStatusName', width: 90, align: 'center' },
  {
    title: '계좌수',
    key: 'count',
    width: 110,
    align: 'right',
    render: (_, row) => `${row.accountCount ?? 0} (활성 ${row.openAccountCount ?? 0})`,
  },
  { title: '연체계좌', dataIndex: 'overdueAccountCount', width: 80, align: 'right' },
  { title: '누적 실행액', dataIndex: 'totalExecutedAmount', align: 'right', render: won },
  { title: '대출잔액', dataIndex: 'totalOutstandingBalance', align: 'right', render: won },
  { title: '연체잔액', dataIndex: 'overdueBalance', align: 'right', render: won },
  { title: '연체율', dataIndex: 'overdueRate', width: 80, align: 'right', render: rate },
  { title: '가중평균금리', dataIndex: 'weightedAverageRate', width: 100, align: 'right', render: rate },
]

const CUSTOMER_COLUMNS: TableProps<CustomerLoanRow>['columns'] = [
  { title: '순위', dataIndex: 'balanceRank', width: 60, align: 'center' },
  {
    title: '고객',
    key: 'customer',
    render: (_, row) => `${row.customerName ?? '-'} (고객번호 ${row.customerId ?? '-'})`,
  },
  {
    title: '계좌수',
    key: 'count',
    width: 110,
    align: 'right',
    render: (_, row) => `${row.accountCount ?? 0} (활성 ${row.openAccountCount ?? 0})`,
  },
  { title: '누적 실행액', dataIndex: 'totalExecutedAmount', align: 'right', render: won },
  { title: '대출잔액', dataIndex: 'totalOutstandingBalance', align: 'right', render: won },
  { title: '잔액 점유율', dataIndex: 'balanceShare', width: 100, align: 'right', render: rate },
  {
    title: '연체',
    dataIndex: 'overdue',
    width: 70,
    align: 'center',
    render: (value?: boolean) => (value ? <Tag color="red">연체</Tag> : <Tag color="green">정상</Tag>),
  },
  {
    title: '최장 연체',
    dataIndex: 'maxOverdueDays',
    width: 90,
    align: 'right',
    render: (value?: number) => (value ? `${value}일` : '-'),
  },
]

function DashboardPage() {
  const { message } = App.useApp()
  const businessDate = useBusinessDate()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [version, setVersion] = useState(0)

  // 새로고침 버튼 또는 영업일 변경 시 다시 조회 (통계 기준일 = 영업일)
  useEffect(() => {
    let ignore = false
    Promise.all([
      getDashboardSummary(),
      getProductStatistics(),
      getCustomerStatistics({ limit: TOP_CUSTOMERS }),
      getMonthlyTrend(),
    ])
      .then(([summary, products, customers, monthly]) => {
        if (!ignore) {
          setData({ summary, products, customers, monthly })
        }
      })
      .catch((error: unknown) => {
        if (!ignore) {
          message.error(toErrorMessage(error))
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false)
        }
      })
    return () => {
      ignore = true
    }
  }, [version, businessDate?.businessDate, message])

  const refresh = () => {
    setLoading(true)
    setVersion((value) => value + 1)
  }

  if (loading && !data) {
    return (
      <div className="panel-loading">
        <Spin />
      </div>
    )
  }
  if (!data) {
    return null
  }

  const { summary, products, customers, monthly } = data
  const total = products.total

  return (
    <div className="screen">
      <Card
        size="small"
        title={`여신 현황 (기준일 ${formatDate(summary.baseDate) ?? '-'})`}
        extra={
          <Button size="small" icon={<ReloadOutlined />} loading={loading} onClick={refresh}>
            새로고침
          </Button>
        }
      >
        <Row gutter={[12, 12]}>
          <Col span={5}>
            <Card size="small" className="stat-card">
              <Statistic title="대출잔액" value={formatWon(summary.totalOutstandingBalance)} />
            </Card>
          </Col>
          <Col span={5}>
            <Card size="small" className="stat-card">
              <Statistic title="누적 실행액" value={formatWon(summary.totalExecutedAmount)} />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small" className="stat-card">
              <Statistic title="계좌 (전체)" value={`${summary.totalAccountCount ?? 0}개`} />
              <Typography.Text className="stat-sub">
                정상 {summary.normalAccountCount ?? 0} · 연체 {summary.overdueAccountCount ?? 0} · 완제{' '}
                {summary.paidOffAccountCount ?? 0}
              </Typography.Text>
            </Card>
          </Col>
          <Col span={5}>
            <Card size="small" className="stat-card stat-danger">
              <Statistic title="연체율" value={formatRate(summary.overdueRate)} />
              <Typography.Text className="stat-sub">연체잔액 {formatWon(summary.overdueBalance)}</Typography.Text>
            </Card>
          </Col>
          <Col span={5}>
            <Card size="small" className="stat-card stat-danger">
              <Statistic title="30일 이상 연체율" value={formatRate(summary.overdue30Rate)} />
              <Typography.Text className="stat-sub">
                {summary.overdue30AccountCount ?? 0}개 계좌 · {formatWon(summary.overdue30Balance)}
              </Typography.Text>
            </Card>
          </Col>
        </Row>
      </Card>

      <Row gutter={12}>
        <Col span={16}>
          <Card size="small" title={`월별 추이 (${monthly.from ?? ''} ~ ${monthly.to ?? ''})`}>
            <ResponsiveContainer width="100%" height={280}>
              <ComposedChart data={monthly.months ?? []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="yearMonth" />
                <YAxis tickFormatter={toMillions} width={70} />
                <Tooltip formatter={tooltipWon} />
                <Legend />
                <Bar dataKey="executedAmount" name="실행액" fill={CHART_COLORS.primary} />
                <Bar dataKey="repaidPrincipal" name="상환원금" fill={CHART_COLORS.positive} />
                <Line dataKey="cumulativeNetChange" name="누적 순증" stroke={CHART_COLORS.accent} strokeWidth={2} />
              </ComposedChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col span={8}>
          <Card size="small" title="신청 상태별 건수">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={summary.applicationStatusCounts ?? []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="statusName" />
                <YAxis allowDecimals={false} width={40} />
                <Tooltip formatter={tooltipCount} />
                <Bar dataKey="count" name="건수" fill={CHART_COLORS.primary} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      <Card size="small" title="상품별 현황">
        <Table<ProductStatisticsRow>
          className="numeric"
          size="small"
          bordered
          rowKey="productId"
          columns={PRODUCT_COLUMNS}
          dataSource={products.products ?? []}
          pagination={false}
          summary={() =>
            total && (
              <Table.Summary.Row className="summary-row">
                <Table.Summary.Cell index={0} colSpan={2} align="center">
                  합계
                </Table.Summary.Cell>
                <Table.Summary.Cell index={2} align="right">
                  {`${total.accountCount ?? 0} (활성 ${total.openAccountCount ?? 0})`}
                </Table.Summary.Cell>
                <Table.Summary.Cell index={3} align="right">
                  {total.overdueAccountCount ?? 0}
                </Table.Summary.Cell>
                <Table.Summary.Cell index={4} align="right">
                  {formatWon(total.totalExecutedAmount)}
                </Table.Summary.Cell>
                <Table.Summary.Cell index={5} align="right">
                  {formatWon(total.totalOutstandingBalance)}
                </Table.Summary.Cell>
                <Table.Summary.Cell index={6} align="right">
                  {formatWon(total.overdueBalance)}
                </Table.Summary.Cell>
                <Table.Summary.Cell index={7} align="right">
                  {formatRate(total.overdueRate)}
                </Table.Summary.Cell>
                <Table.Summary.Cell index={8} align="right">
                  {formatRate(total.weightedAverageRate)}
                </Table.Summary.Cell>
              </Table.Summary.Row>
            )
          }
        />
      </Card>

      <Card size="small" title={`잔액 상위 고객 ${TOP_CUSTOMERS}명`}>
        <Table<CustomerLoanRow>
          className="numeric"
          size="small"
          bordered
          rowKey="customerId"
          columns={CUSTOMER_COLUMNS}
          dataSource={customers.customers ?? []}
          pagination={false}
        />
      </Card>
    </div>
  )
}

export default DashboardPage