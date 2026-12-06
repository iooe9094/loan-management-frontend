import { useEffect, useState } from 'react'
import { App, Button, Card, Descriptions, Form, Spin, Typography } from 'antd'
import type { DescriptionsProps } from 'antd'
import { DollarOutlined } from '@ant-design/icons'
import { ApiError } from '../../api/client'
import { getRepaymentDue, getTransactions, repay } from '../../api/repayments'
import type {
  RepaymentDueResponse,
  RepaymentResultResponse,
  RepaymentTransactionResponse,
} from '../../api/types'
import AmountInput from '../../components/AmountInput'
import CodeTag from '../../components/CodeTag'
import { toErrorMessage } from '../../utils/error'
import { formatDate, formatRate, formatWon } from '../../utils/format'
import { applyFieldErrors } from '../../utils/formErrors'
import { ACCOUNT_STATUS_COLORS } from '../account/accountLabels'
import TransactionTable from '../account/TransactionTable'

type FormValues = {
  amount?: number
}

type Props = {
  accountId: number
  /** 상환 후 목록 새로고침 (연체 → 정상, 정상 → 완제로 바뀔 수 있음) */
  onRepaid: () => void
}

function RepaymentPanel({ accountId, onRepaid }: Props) {
  const { message, modal } = App.useApp()
  const [form] = Form.useForm<FormValues>()
  const [due, setDue] = useState<RepaymentDueResponse | null>(null)
  const [transactions, setTransactions] = useState<RepaymentTransactionResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState<string | null>(null)
  const [result, setResult] = useState<RepaymentResultResponse | null>(null)
  // 이 값을 바꾸면 예정액·거래 내역을 다시 조회
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let ignore = false

    getTransactions(accountId)
      .then((list) => {
        if (!ignore) {
          setTransactions(list)
        }
      })
      .catch((error: unknown) => {
        if (!ignore) {
          message.error(toErrorMessage(error))
        }
      })

    getRepaymentDue(accountId)
      .then((nextDue) => {
        if (!ignore) {
          setDue(nextDue)
          setNotice(null)
        }
      })
      .catch((error: unknown) => {
        if (ignore) {
          return
        }
        setDue(null)
        if (error instanceof ApiError && error.code === 'ACCOUNT_ALREADY_PAID_OFF') {
          setNotice(error.message) // 완제 계좌는 오류가 아니라 안내
        } else {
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
  }, [accountId, version, message])

  const refresh = () => {
    setLoading(true)
    setVersion((value) => value + 1)
  }

  const handleRepay = async () => {
    if (!due) {
      return
    }
    let values: FormValues
    try {
      values = await form.validateFields()
    } catch {
      return
    }
    const amount = values.amount ?? 0

    modal.confirm({
      title: '상환 처리',
      content: `계좌 ${due.accountNo ?? ''} ${due.installmentNo ?? ''}회차를 입금액 ${formatWon(amount)}으로 상환합니다.`,
      okText: '상환',
      cancelText: '취소',
      onOk: async () => {
        try {
          const repaid = await repay(accountId, amount)
          setResult(repaid)
          message.success('상환을 처리했습니다.')
          form.resetFields()
          refresh()
          onRepaid()
        } catch (error) {
          if (error instanceof ApiError && error.code === 'REPAYMENT_AMOUNT_MISMATCH') {
            // 그 사이 영업일이 바뀌어 연체이자가 달라졌을 수 있음 → 예정액 다시 조회
            form.setFields([{ name: 'amount', errors: [error.message] }])
            refresh()
            return
          }
          if (applyFieldErrors(form, error)) {
            return
          }
          message.error(toErrorMessage(error))
        }
      },
    })
  }

  const overdue = (due?.overdueDays ?? 0) > 0

  const dueItems: DescriptionsProps['items'] = due
    ? [
        { key: 'installment', label: '회차', children: `${due.installmentNo ?? '-'}회차` },
        { key: 'dueDate', label: '납입예정일', children: formatDate(due.dueDate) ?? '-' },
        { key: 'baseDate', label: '기준일(영업일)', children: formatDate(due.baseDate) ?? '-' },
        { key: 'principal', label: '원금', children: formatWon(due.principalAmount) },
        { key: 'interest', label: '이자', children: formatWon(due.interestAmount) },
        { key: 'scheduled', label: '예정액', children: formatWon(due.scheduledAmount) },
        {
          key: 'overdueDays',
          label: '연체일수',
          children: <Typography.Text type={overdue ? 'danger' : undefined}>{due.overdueDays ?? 0}일</Typography.Text>,
        },
        { key: 'overdueRate', label: '연체이율(연)', children: overdue ? formatRate(due.overdueRate) : '-' },
        {
          key: 'overdueInterest',
          label: '연체이자',
          children: (
            <Typography.Text type={overdue ? 'danger' : undefined}>{formatWon(due.overdueInterestAmount)}</Typography.Text>
          ),
        },
        {
          key: 'total',
          label: '총 납입액',
          span: 3,
          children: <span className="due-total">{formatWon(due.totalDueAmount)}</span>,
        },
      ]
    : []

  const resultItems: DescriptionsProps['items'] = result
    ? [
        { key: 'installment', label: '상환 회차', children: `${result.transaction?.installmentNo ?? '-'}회차` },
        { key: 'amount', label: '거래금액', children: formatWon(result.transaction?.amount) },
        { key: 'date', label: '거래일', children: formatDate(result.transaction?.transactionDate) ?? '-' },
        { key: 'principal', label: '원금', children: formatWon(result.transaction?.principalAmount) },
        { key: 'interest', label: '이자', children: formatWon(result.transaction?.interestAmount) },
        { key: 'overdue', label: '연체이자', children: formatWon(result.transaction?.overdueInterestAmount) },
        { key: 'balance', label: '남은 잔액', children: <strong>{formatWon(result.outstandingBalance)}</strong> },
        {
          key: 'status',
          label: '계좌 상태',
          children: (
            <CodeTag code={result.accountStatus} name={result.accountStatusName} colors={ACCOUNT_STATUS_COLORS} />
          ),
        },
        { key: 'remaining', label: '남은 회차', children: `${result.remainingInstallments ?? 0}회` },
        { key: 'nextDate', label: '다음 납입일', children: formatDate(result.nextDueDate) ?? '-' },
        { key: 'nextAmount', label: '다음 납입액', children: formatWon(result.nextPaymentAmount) },
      ]
    : []

  return (
    <Card size="small" title={`상환 - 계좌 ${due?.accountNo ?? result?.accountNo ?? ''}`}>
      {loading ? (
        <div className="panel-loading">
          <Spin />
        </div>
      ) : (
        <>
          {notice && <Typography.Paragraph type="secondary">{notice}</Typography.Paragraph>}

          {due && (
            <>
              <Descriptions size="small" bordered column={3} items={dueItems} />
              <Form form={form} layout="inline" className="repay-form">
                                <Form.Item
                  label="입금액"
                  name="amount"
                  className="amount-field"
                  rules={[
                    { required: true, message: '입금액을 입력해 주세요.' },
                    {
                      validator(_, value?: number | null) {
                        if (value === undefined || value === null || value === due.totalDueAmount) {
                          return Promise.resolve()
                        }
                        return Promise.reject(new Error('입금액이 이번 회차 총 납입액과 일치해야 합니다.'))
                      },
                    },
                  ]}
                >
                  <AmountInput />
                </Form.Item>
                <Form.Item>
                  <Button onClick={() => form.setFieldValue('amount', due.totalDueAmount)}>예정액 입력</Button>
                </Form.Item>
                <Form.Item>
                  <Button type="primary" icon={<DollarOutlined />} onClick={() => void handleRepay()}>
                    상환
                  </Button>
                </Form.Item>
              </Form>
            </>
          )}

          {result && (
            <>
              <Typography.Title level={5} className="section-title">
                상환 결과
              </Typography.Title>
              <Descriptions size="small" bordered column={3} items={resultItems} />
            </>
          )}

          <Typography.Title level={5} className="section-title">
            상환 거래 내역
          </Typography.Title>
          <TransactionTable transactions={transactions} />
        </>
      )}
    </Card>
  )
}

export default RepaymentPanel