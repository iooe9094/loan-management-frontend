import { useEffect, useState } from 'react'
import { App, Button, Card, Select, Space, Table, Typography } from 'antd'
import type { TableProps } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import { getAccessLogs } from '../../api/privacy'
import type { PrivacyAccessLogResponse } from '../../api/types'
import { toErrorMessage } from '../../utils/error'
import { formatDateTime } from '../../utils/format'

const LIMIT_OPTIONS = [
  { value: 50, label: '최근 50건' },
  { value: 100, label: '최근 100건' },
]

/** 접근 대상 표시 (CUSTOMER → 고객) */
const TARGET_NAMES: Record<string, string> = {
  CUSTOMER: '고객',
}

const COLUMNS: TableProps<PrivacyAccessLogResponse>['columns'] = [
  { title: '기록번호', dataIndex: 'logId', width: 80, align: 'center' },
  {
    title: '접근일시',
    dataIndex: 'accessedAt',
    width: 170,
    align: 'center',
    render: (value?: string) => formatDateTime(value) ?? '-',
  },
  { title: '직원', dataIndex: 'accessedBy', width: 90, align: 'center' },
  { title: '접근 유형', dataIndex: 'accessTypeName', width: 100, align: 'center' },
  {
    title: '대상',
    key: 'target',
    width: 120,
    align: 'center',
    render: (_, log) => `${TARGET_NAMES[log.targetType ?? ''] ?? log.targetType ?? '-'} ${log.targetId ?? ''}`,
  },
  { title: '사유', dataIndex: 'reason', ellipsis: true },
  { title: '접속 IP', dataIndex: 'clientIp', width: 170, className: 'numeric' },
]

function PrivacyAccessLogPage() {
  const { message } = App.useApp()
  const [logs, setLogs] = useState<PrivacyAccessLogResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [limit, setLimit] = useState(50)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let ignore = false
    getAccessLogs({ limit })
      .then((list) => {
        if (!ignore) {
          setLogs(list)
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
  }, [limit, version, message])

  const changeLimit = (next: number) => {
    setLoading(true)
    setLimit(next)
  }

  const refresh = () => {
    setLoading(true)
    setVersion((value) => value + 1)
  }

  return (
    <div className="screen">
      <Card
        size="small"
        title="개인정보 접속기록"
        extra={
          <Space>
            <Select<number> size="small" value={limit} options={LIMIT_OPTIONS} onChange={changeLimit} />
            <Button size="small" icon={<ReloadOutlined />} onClick={refresh}>
              새로고침
            </Button>
          </Space>
        }
      >
        <Typography.Paragraph type="secondary">
          고객 실명번호 원본 조회 기록입니다. 직원·일시·대상·사유·접속 IP가 저장되며, 기록은 수정하거나 삭제할 수
          없습니다(DB 트리거로 차단).
        </Typography.Paragraph>
        <Table<PrivacyAccessLogResponse>
          size="small"
          bordered
          rowKey="logId"
          columns={COLUMNS}
          dataSource={logs}
          loading={loading}
          pagination={{ pageSize: 20, showTotal: (total) => `총 ${total}건` }}
        />
      </Card>
    </div>
  )
}

export default PrivacyAccessLogPage