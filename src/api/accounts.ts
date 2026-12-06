import { toQueryString } from '../utils/query'
import { api } from './client'
import type { operations } from './schema'
import type { ExecuteRequest, LoanAccountDetailResponse, LoanAccountPage } from './types'

/** 계좌 목록 검색 조건 (Swagger 문서에서 생성: customerId, status, page, size) */
export type AccountSearchQuery = NonNullable<operations['getAccounts']['parameters']['query']>

/** 대출 실행: 승인된 신청으로 계좌 개설 + 상환 스케줄 생성 (응답 201) */
export function executeLoan(applicationId: number): Promise<LoanAccountDetailResponse> {
  const body: ExecuteRequest = { applicationId }
  return api.post<LoanAccountDetailResponse>('/api/accounts', body)
}

/** 계좌 목록 (페이지 번호는 1부터) */
export function searchAccounts(query: AccountSearchQuery): Promise<LoanAccountPage> {
  return api.get<LoanAccountPage>(`/api/accounts${toQueryString(query)}`)
}

/** 계좌 상세 (상환 스케줄표 + 합계) */
export function getAccount(accountId: number): Promise<LoanAccountDetailResponse> {
  return api.get<LoanAccountDetailResponse>(`/api/accounts/${accountId}`)
}