import { Descriptions, Typography } from 'antd'
import type { DescriptionsProps } from 'antd'
import type { LoanAccountDetailResponse } from '../../api/types'
import CodeTag from '../../components/CodeTag'
import { formatDate, formatRate, formatWon } from '../../utils/format'
import { ACCOUNT_STATUS_COLORS } from './accountLabels'
import ScheduleTable from './ScheduleTable'

type Props = {
  detail: LoanAccountDetailResponse
}

/** 계좌 요약 + 상환 스케줄표 (3300 실행 결과, 4100 상세에서 함께 사용) */
function AccountDetailView({ detail }: Props) {
  const account = detail.account
  if (!account) {
    return null
  }

  const items: DescriptionsProps['items'] = [
    { key: 'accountNo', label: '계좌번호', children: <strong className="numeric">{account.accountNo}</strong> },
    {
      key: 'status',
      label: '상태',
      children: <CodeTag code={account.status} name={account.statusName} colors={ACCOUNT_STATUS_COLORS} />,
    },
    { key: 'applicationId', label: '신청번호', children: account.applicationId },
    {
      key: 'customer',
      label: '고객',
      children: `${account.customerName ?? '-'} (고객번호 ${account.customerId ?? '-'})`,
    },
    { key: 'product', label: '상품', children: account.productName ?? '-' },
    { key: 'method', label: '상환방식', children: account.repaymentMethodName ?? '-' },
    {
      key: 'principal',
      label: '대출원금',
      children: <span className="numeric">{formatWon(account.principalAmount)}</span>,
    },
    {
      key: 'balance',
      label: '대출잔액',
      children: <strong className="numeric">{formatWon(account.outstandingBalance)}</strong>,
    },
    { key: 'rate', label: '금리(연)', children: formatRate(account.interestRate) },
    { key: 'term', label: '대출기간', children: `${account.termMonths ?? '-'}개월` },
    { key: 'execution', label: '실행일', children: formatDate(account.executionDate) ?? '-' },
    { key: 'maturity', label: '만기일', children: formatDate(account.maturityDate) ?? '-' },
  ]

  return (
    <>
      <Descriptions size="small" bordered column={3} items={items} />
      <Typography.Title level={5} className="section-title">
        상환 스케줄
      </Typography.Title>
      <ScheduleTable
        schedules={detail.schedules ?? []}
        totalPrincipal={detail.totalPrincipal}
        totalInterest={detail.totalInterest}
        totalPayment={detail.totalPayment}
      />
    </>
  )
}

export default AccountDetailView