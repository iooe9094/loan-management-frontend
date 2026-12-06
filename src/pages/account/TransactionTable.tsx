import { Table } from 'antd'
import type { TableProps } from 'antd'
import type { RepaymentTransactionResponse } from '../../api/types'
import { formatDate, formatWon } from '../../utils/format'

const COLUMNS: TableProps<RepaymentTransactionResponse>['columns'] = [
  {
    title: '거래일',
    dataIndex: 'transactionDate',
    width: 110,
    align: 'center',
    render: (value?: string) => formatDate(value) ?? '-',
  },
  { title: '회차', dataIndex: 'installmentNo', width: 60, align: 'center' },
  { title: '거래금액', dataIndex: 'amount', align: 'right', render: (value?: number) => formatWon(value) },
  { title: '원금', dataIndex: 'principalAmount', align: 'right', render: (value?: number) => formatWon(value) },
  { title: '이자', dataIndex: 'interestAmount', align: 'right', render: (value?: number) => formatWon(value) },
  {
    title: '연체이자',
    dataIndex: 'overdueInterestAmount',
    align: 'right',
    render: (value?: number) => formatWon(value),
  },
  { title: '거래 후 잔액', dataIndex: 'balanceAfter', align: 'right', render: (value?: number) => formatWon(value) },
  { title: '처리자', dataIndex: 'createdBy', width: 90, align: 'center' },
]

type Props = {
  transactions: RepaymentTransactionResponse[]
}

/** 상환 거래 내역: 원금·이자·연체이자를 나눠 표시 */
function TransactionTable({ transactions }: Props) {
  return (
    <Table<RepaymentTransactionResponse>
      className="numeric"
      size="small"
      bordered
      rowKey="transactionId"
      columns={COLUMNS}
      dataSource={transactions}
      pagination={transactions.length > 10 ? { pageSize: 10 } : false}
      locale={{ emptyText: '상환 거래가 없습니다.' }}
    />
  )
}

export default TransactionTable