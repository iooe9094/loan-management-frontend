import { useEffect, useState } from 'react'
import { App, Button, Card, Col, Row, Spin, Statistic, Table, Tag, Typography } from 'antd'
import type { TableProps } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { getOverdueStatistics } from '../../api/statistics'
import type { OverdueAccountRow, OverdueBucket, OverdueBucketRow, OverdueStatisticsResponse } from '../../api/types'
import { useBusinessDate } from '../../stores/businessDate'
import { toErrorMessage } from '../../utils/error'
import { formatDate, formatRate, formatWon } from '../../utils/format'
import { BUCKET_COLORS, toMillions, tooltipWon } from './statisticsFormat'

/** 연체 계좌 목록 최대 건수 */
const ACCOUNT_LIMIT = 50

const won = (value?: number) => formatWon(value)

function BucketTag({ bucket, name }: { bucket?: OverdueBucket; name?: string }) {
  if (!bucket) {
    return '-'
  }
  return <Tag color={BUCKET_COLORS[bucket]}>{name ?? bucket}</Tag>
}

const BUCKET_COLUMNS: TableProps<OverdueBucketRow>['columns'] = [
  {
    title: '연체 구간',
    key: 'bucket',
    width: 120,
    align: 'center',
    render: (_, row) => <BucketTag bucket={row.bucket} name={row.bucketName} />,
  },
  { title: '건전성 분류', dataIndex: 'soundnessClass', width: 100, align: 'center' },
  { title: '계좌수', dataIndex: 'accountCount', width: 80, align: 'right' },
  { title: '대출잔액', dataIndex: 'outstandingBalance', align: 'right', render: won },
  { title: '연체금액', dataIndex: 'overdueAmount', align: 'right', render: won },
  {
    title: '연체잔액 비중',
    dataIndex: 'rateOfTotal',
    width: 110,
    align: 'right',
    render: (value?: number) => formatRate(value),
  },
]

const ACCOUNT_COLUMNS: TableProps<OverdueAccountRow>['columns'] = [
  {
    title: '구간',
    key: 'bucket',
    width: 110,
    align: 'center',
    render: (_, row) => <BucketTag bucket={row.bucket} name={row.bucketName} />,
  },
  { title: '계좌번호', dataIndex: 'accountNo', width: 150 },
  { title: '고객', dataIndex: 'customerName', width: 100 },
  { title: '상품', dataIndex: 'productName', ellipsis: true },
  {
    title: '최초 미납일',
    dataIndex: 'oldestDueDate',
    width: 110,
    align: 'center',
    render: (value?: string) => formatDate(value) ?? '-',
  },
  {
    title: '연체일수',
    dataIndex: 'overdueDays',
    width: 80,
    align: 'right',
    render: (value?: number) => `${value ?? 0}일`,
  },
  {
    title: '연체 회차',
    dataIndex: 'overdueInstallmentCount',
    width: 80,
    align: 'right',
    render: (value?: number) => `${value ?? 0}회`,
  },
  { title: '연체금액', dataIndex: 'overdueAmount', align: 'right', render: won },
  { title: '대출잔액', dataIndex: 'outstandingBalance', align: 'right', render: won },
]

function OverdueStatusPage() {
  const { message } = App.useApp()
  const businessDate = useBusinessDate()
  const [bucket, setBucket] = useState<OverdueBucket | undefined>(undefined)
  const [data, setData] = useState<OverdueStatisticsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [version, setVersion] = useState(0)

  // 구간 필터, 새로고침, 영업일 변경 시 다시 조회
  useEffect(() => {
    let ignore = false
    getOverdueStatistics({ bucket, limit: ACCOUNT_LIMIT })
      .then((result) => {
        if (!ignore) {
          setData(result)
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
  }, [bucket, version, businessDate?.businessDate, message])

  const changeBucket = (next: OverdueBucket | undefined) => {
    setLoading(true)
    setBucket(next)
  }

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

  return (
    <div className="screen">
      <Card
        size="small"
        title={`연체 현황 (기준일 ${formatDate(data.baseDate) ?? '-'})`}
        extra={
          <Button size="small" icon={<ReloadOutlined />} loading={loading} onClick={refresh}>
            새로고침
          </Button>
        }
      >
        <Row gutter={12}>
          <Col span={8}>
            <Card size="small" className="stat-card stat-danger">
              <Statistic title="연체 계좌" value={`${data.overdueAccountCount ?? 0}개`} />
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small" className="stat-card stat-danger">
              <Statistic title="연체 계좌 잔액" value={formatWon(data.overdueBalance)} />
            </Card>
          </Col>
          <Col span={8}>
            <Card size="small" className="stat-card stat-danger">
              <Statistic title="연체율 (잔액 기준)" value={formatRate(data.overdueRate)} />
            </Card>
          </Col>
        </Row>
      </Card>

      <Row gutter={12}>
        <Col span={14}>
          <Card size="small" title="연체 구간별 현황 (행을 클릭하면 아래 목록이 그 구간만 표시)">
            <Table<OverdueBucketRow>
              className="numeric clickable-rows"
              size="small"
              bordered
              rowKey="bucket"
              columns={BUCKET_COLUMNS}
              dataSource={data.buckets ?? []}
              pagination={false}
              onRow={(row) => ({ onClick: () => changeBucket(row.bucket === bucket ? undefined : row.bucket) })}
              rowClassName={(row) => (row.bucket === bucket ? 'row-selected' : '')}
            />
          </Card>
        </Col>
        <Col span={10}>
          <Card size="small" title="구간별 대출잔액">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.buckets ?? []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="bucketName" />
                <YAxis tickFormatter={toMillions} width={70} />
                <Tooltip formatter={tooltipWon} />
                <Bar dataKey="outstandingBalance" name="대출잔액">
                  {(data.buckets ?? []).map((row) => (
                    <Cell key={row.bucket} fill={row.bucket ? BUCKET_COLORS[row.bucket] : '#d9d9d9'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      <Card
        size="small"
        title={`연체 계좌 목록${bucket ? ' - 선택한 구간' : ''} (${data.accounts?.length ?? 0} / ${data.accountTotalCount ?? 0}건)`}
        extra={
          bucket && (
            <Button size="small" onClick={() => changeBucket(undefined)}>
              전체 구간 보기
            </Button>
          )
        }
      >
        <Table<OverdueAccountRow>
          className="numeric"
          size="small"
          bordered
          rowKey="accountId"
          columns={ACCOUNT_COLUMNS}
          dataSource={data.accounts ?? []}
          loading={loading}
          pagination={false}
          locale={{ emptyText: '연체 계좌가 없습니다.' }}
        />
        <Typography.Paragraph type="secondary" className="hint">
          최대 {ACCOUNT_LIMIT}건까지 연체일수가 긴 순서로 표시합니다.
        </Typography.Paragraph>
      </Card>
    </div>
  )
}

export default OverdueStatusPage