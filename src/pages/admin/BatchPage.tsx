import { useCallback, useEffect, useRef, useState } from 'react'
import { App, Button, Card, Descriptions, Select, Space, Table, Typography } from 'antd'
import type { TableProps } from 'antd'
import { PlayCircleOutlined, ReloadOutlined } from '@ant-design/icons'
import { getBatchHistories, runOverdueBatch } from '../../api/batch'
import { ApiError } from '../../api/client'
import type { BatchJobHistoryResponse, BatchRunResponse } from '../../api/types'
import CodeTag from '../../components/CodeTag'
import { useBusinessDate } from '../../stores/businessDate'
import { toErrorMessage } from '../../utils/error'
import { formatDate, formatDateTime } from '../../utils/format'
import { BATCH_STATUS_COLORS, HISTORY_LIMIT_OPTIONS } from './batchLabels'

const DEFAULT_LIMIT = 20

const COLUMNS: TableProps<BatchJobHistoryResponse>['columns'] = [
  { title: '이력번호', dataIndex: 'historyId', width: 80, align: 'center' },
  { title: '배치', dataIndex: 'jobName', width: 140 },
  {
    title: '기준일',
    dataIndex: 'baseDate',
    width: 110,
    align: 'center',
    render: (value?: string) => formatDate(value) ?? '-',
  },
  {
    title: '상태',
    key: 'status',
    width: 80,
    align: 'center',
    render: (_, history) => (
      <CodeTag code={history.status} name={history.statusName} colors={BATCH_STATUS_COLORS} />
    ),
  },
  { title: '처리건수', dataIndex: 'processedCount', width: 80, align: 'right' },
  {
    title: '시작',
    dataIndex: 'startedAt',
    width: 170,
    align: 'center',
    render: (value?: string) => formatDateTime(value) ?? '-',
  },
  {
    title: '소요',
    dataIndex: 'elapsedMillis',
    width: 80,
    align: 'right',
    render: (value?: number) => (value === undefined ? '-' : `${(value / 1000).toFixed(2)}초`),
  },
  { title: '실행자', dataIndex: 'executedBy', width: 90, align: 'center' },
  { title: '메시지', dataIndex: 'message', ellipsis: true, render: (value?: string) => value || '-' },
]

function BatchPage() {
  const { message, modal } = App.useApp()
  const businessDate = useBusinessDate()
  const [histories, setHistories] = useState<BatchJobHistoryResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [limit, setLimit] = useState(DEFAULT_LIMIT)
  const [lastRun, setLastRun] = useState<BatchRunResponse | null>(null)

  const requestSeq = useRef(0)

  const request = useCallback(
    (nextLimit: number) => {
      const seq = ++requestSeq.current
      getBatchHistories({ limit: nextLimit })
        .then((list) => {
          if (seq === requestSeq.current) {
            setHistories(list)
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
    request(DEFAULT_LIMIT)
  }, [request])

  const reload = (nextLimit: number = limit) => {
    setLimit(nextLimit)
    setLoading(true)
    request(nextLimit)
  }

  const handleRun = () => {
    modal.confirm({
      title: '연체 배치 실행',
      content: `기준일(영업일) ${formatDate(businessDate?.businessDate) ?? '-'} 기준으로 납입예정일이 지난 미납 회차와 해당 계좌를 연체로 바꿉니다. 같은 기준일로 여러 번 실행해도 결과는 같습니다.`,
      okText: '실행',
      cancelText: '취소',
      onOk: async () => {
        try {
          const run = await runOverdueBatch()
          setLastRun(run)
          message.success('연체 배치를 실행했습니다.')
        } catch (error) {
          if (error instanceof ApiError && error.code === 'BATCH_ALREADY_RUNNING') {
            message.warning(error.message)
          } else {
            message.error(toErrorMessage(error))
          }
        } finally {
          reload() // 성공·실패 모두 이력에 남으므로 다시 조회
        }
      },
    })
  }

  return (
    <div className="screen">
      <Card
        size="small"
        title="연체 배치"
        extra={
          <Button type="primary" icon={<PlayCircleOutlined />} onClick={handleRun}>
            지금 실행
          </Button>
        }
      >
        <Typography.Paragraph type="secondary">
          기준일(영업일)까지 납입예정일이 지난 미납 회차를 연체로, 해당 계좌를 연체 상태로 바꿉니다. 매일 00:30에
          자동 실행되며, 여기서는 직원이 수동으로 실행할 수 있습니다. 현재 기준일:{' '}
          <strong>{formatDate(businessDate?.businessDate) ?? '-'}</strong>
        </Typography.Paragraph>

        {lastRun && (
          <Descriptions
            size="small"
            bordered
            column={3}
            title="방금 실행한 결과"
            items={[
              { key: 'historyId', label: '이력번호', children: lastRun.historyId },
              { key: 'baseDate', label: '기준일', children: formatDate(lastRun.baseDate) ?? '-' },
              {
                key: 'status',
                label: '상태',
                children: <CodeTag code={lastRun.status} name={lastRun.statusName} colors={BATCH_STATUS_COLORS} />,
              },
              { key: 'schedules', label: '연체 전환 회차', children: `${lastRun.overdueSchedules ?? 0}건` },
              { key: 'accounts', label: '연체 전환 계좌', children: `${lastRun.overdueAccounts ?? 0}건` },
              { key: 'message', label: '메시지', children: lastRun.message || '-' },
            ]}
          />
        )}
      </Card>

      <Card
        size="small"
        title="실행 이력"
        extra={
          <Space>
            <Select<number> size="small" value={limit} options={HISTORY_LIMIT_OPTIONS} onChange={(value) => reload(value)} />
            <Button size="small" icon={<ReloadOutlined />} onClick={() => reload()}>
              새로고침
            </Button>
          </Space>
        }
      >
        <Table<BatchJobHistoryResponse>
          size="small"
          bordered
          rowKey="historyId"
          columns={COLUMNS}
          dataSource={histories}
          loading={loading}
          rowClassName={(history) => (history.status === 'FAILED' ? 'row-overdue' : '')}
          pagination={false}
        />
      </Card>
    </div>
  )
}

export default BatchPage