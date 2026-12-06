import { Table } from 'antd'
import type { TableProps } from 'antd'
import type { RepaymentScheduleResponse } from '../../api/types'
import CodeTag from '../../components/CodeTag'
import { formatDate, formatWon } from '../../utils/format'
import { SCHEDULE_STATUS_COLORS } from './accountLabels'

const COLUMNS: TableProps<RepaymentScheduleResponse>['columns'] = [
  { title: '회차', dataIndex: 'installmentNo', width: 60, align: 'center' },
  {
    title: '납입예정일',
    dataIndex: 'dueDate',
    width: 110,
    align: 'center',
    render: (value?: string) => formatDate(value) ?? '-',
  },
  { title: '원금', dataIndex: 'principalAmount', align: 'right', render: (value?: number) => formatWon(value) },
  { title: '이자', dataIndex: 'interestAmount', align: 'right', render: (value?: number) => formatWon(value) },
  { title: '납입예정액', dataIndex: 'totalAmount', align: 'right', render: (value?: number) => formatWon(value) },
  {
    title: '납입 후 잔액',
    dataIndex: 'remainingBalance',
    align: 'right',
    render: (value?: number) => formatWon(value),
  },
  { title: '납입금액', dataIndex: 'paidAmount', align: 'right', render: (value?: number) => formatWon(value) },
  {
    title: '납입일',
    dataIndex: 'paidDate',
    width: 110,
    align: 'center',
    render: (value?: string) => formatDate(value) ?? '-',
  },
  {
    title: '상태',
    key: 'status',
    width: 80,
    align: 'center',
    render: (_, schedule) => (
      <CodeTag code={schedule.status} name={schedule.statusName} colors={SCHEDULE_STATUS_COLORS} />
    ),
  },
]

type Props = {
  schedules: RepaymentScheduleResponse[]
  totalPrincipal?: number
  totalInterest?: number
  totalPayment?: number
}

/** 상환 스케줄표: 연체 회차는 빨간 줄, 맨 아래 합계 (합계도 서버 계산값) */
function ScheduleTable({ schedules, totalPrincipal, totalInterest, totalPayment }: Props) {
  return (
    <Table<RepaymentScheduleResponse>
      className="numeric"
      size="small"
      bordered
      rowKey="scheduleId"
      columns={COLUMNS}
      dataSource={schedules}
      rowClassName={(schedule) => (schedule.status === 'OVERDUE' ? 'row-overdue' : '')}
      pagination={schedules.length > 12 ? { pageSize: 12, showTotal: (total) => `총 ${total}회차` } : false}
      summary={() => (
        <Table.Summary.Row className="summary-row">
          <Table.Summary.Cell index={0} colSpan={2} align="center">
            합계
          </Table.Summary.Cell>
          <Table.Summary.Cell index={2} align="right">
            {formatWon(totalPrincipal)}
          </Table.Summary.Cell>
          <Table.Summary.Cell index={3} align="right">
            {formatWon(totalInterest)}
          </Table.Summary.Cell>
          <Table.Summary.Cell index={4} align="right">
            {formatWon(totalPayment)}
          </Table.Summary.Cell>
          <Table.Summary.Cell index={5} colSpan={4} />
        </Table.Summary.Row>
      )}
    />
  )
}

export default ScheduleTable