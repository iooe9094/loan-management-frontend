import { useEffect, useState } from 'react'
import { App, Card, Spin, Typography } from 'antd'
import { getAccount } from '../../api/accounts'
import { getTransactions } from '../../api/repayments'
import type { LoanAccountDetailResponse, RepaymentTransactionResponse } from '../../api/types'
import { toErrorMessage } from '../../utils/error'
import AccountDetailView from './AccountDetailView'
import TransactionTable from './TransactionTable'

type Props = {
  accountId: number
}

/** 4100 계좌 상세: 계좌·스케줄과 거래 내역을 함께 조회 */
function AccountDetailPanel({ accountId }: Props) {
  const { message } = App.useApp()
  const [detail, setDetail] = useState<LoanAccountDetailResponse | null>(null)
  const [transactions, setTransactions] = useState<RepaymentTransactionResponse[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let ignore = false
    // 두 요청을 동시에 보내고 둘 다 끝나면 한 번에 반영
    Promise.all([getAccount(accountId), getTransactions(accountId)])
      .then(([accountDetail, list]) => {
        if (!ignore) {
          setDetail(accountDetail)
          setTransactions(list)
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
  }, [accountId, message])

  return (
    <Card size="small" title={`계좌 상세 - ${detail?.account?.accountNo ?? ''}`}>
      {loading || !detail ? (
        <div className="panel-loading">
          <Spin />
        </div>
      ) : (
        <>
          <AccountDetailView detail={detail} />
          <Typography.Title level={5} className="section-title">
            상환 거래 내역
          </Typography.Title>
          <TransactionTable transactions={transactions} />
        </>
      )}
    </Card>
  )
}

export default AccountDetailPanel