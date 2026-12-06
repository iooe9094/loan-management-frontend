import { api } from './client'
import type {
  RepaymentDueResponse,
  RepaymentRequest,
  RepaymentResultResponse,
  RepaymentTransactionResponse,
} from './types'

/** 계좌별 상환 거래 내역 */
export function getTransactions(accountId: number): Promise<RepaymentTransactionResponse[]> {
  return api.get<RepaymentTransactionResponse[]>(`/api/accounts/${accountId}/repayments`)
}

/** 이번 회차 납입 예정액 (영업일 기준 연체이자 포함, 서버 계산) */
export function getRepaymentDue(accountId: number): Promise<RepaymentDueResponse> {
  return api.get<RepaymentDueResponse>(`/api/accounts/${accountId}/repayments/due`)
}

/** 상환: 다음 미납 회차 납입 (응답 201) */
export function repay(accountId: number, amount: number): Promise<RepaymentResultResponse> {
  const body: RepaymentRequest = { amount }
  return api.post<RepaymentResultResponse>(`/api/accounts/${accountId}/repayments`, body)
}