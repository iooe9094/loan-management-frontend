import { toQueryString } from '../utils/query'
import { api } from './client'
import type { operations } from './schema'
import type {
  ApproveRequest,
  LoanApplicationCreateRequest,
  LoanApplicationHistoryResponse,
  LoanApplicationPage,
  LoanApplicationResponse,
  ReasonRequest,
  ReviewStartRequest,
} from './types'

/** 신청 목록 검색 조건 (Swagger 문서에서 생성: customerId, status, page, size) */
export type ApplicationSearchQuery = NonNullable<operations['getApplications']['parameters']['query']>

/** 신청 목록 (페이지 번호는 1부터) */
export function searchApplications(query: ApplicationSearchQuery): Promise<LoanApplicationPage> {
  return api.get<LoanApplicationPage>(`/api/applications${toQueryString(query)}`)
}

/** 신청 단건 (최신 상태 다시 받기) */
export function getApplication(applicationId: number): Promise<LoanApplicationResponse> {
  return api.get<LoanApplicationResponse>(`/api/applications/${applicationId}`)
}

/** 대출 신청 접수 → 새 신청번호 (응답 201) */
export function applyLoan(body: LoanApplicationCreateRequest): Promise<number> {
  return api.post<number>('/api/applications', body)
}

/** 상태 변경 이력 */
export function getApplicationHistories(applicationId: number): Promise<LoanApplicationHistoryResponse[]> {
  return api.get<LoanApplicationHistoryResponse[]>(`/api/applications/${applicationId}/histories`)
}

/** 심사 시작: 접수 → 심사중 (의견 선택) */
export function startReview(applicationId: number, comment?: string): Promise<LoanApplicationResponse> {
  const body: ReviewStartRequest = { comment }
  return api.post<LoanApplicationResponse>(`/api/applications/${applicationId}/review`, body)
}

/** 승인: 심사중 → 승인 */
export function approveApplication(applicationId: number, body: ApproveRequest): Promise<LoanApplicationResponse> {
  return api.post<LoanApplicationResponse>(`/api/applications/${applicationId}/approve`, body)
}

/** 거절: 심사중 → 거절 (사유 필수) */
export function rejectApplication(applicationId: number, reason: string): Promise<LoanApplicationResponse> {
  const body: ReasonRequest = { reason }
  return api.post<LoanApplicationResponse>(`/api/applications/${applicationId}/reject`, body)
}

/** 취소: 접수·심사중 → 취소 (사유 필수) */
export function cancelApplication(applicationId: number, reason: string): Promise<LoanApplicationResponse> {
  const body: ReasonRequest = { reason }
  return api.post<LoanApplicationResponse>(`/api/applications/${applicationId}/cancel`, body)
}