import { toQueryString } from '../utils/query'
import { api } from './client'
import type { operations } from './schema'
import type {
  CustomerCreateRequest,
  CustomerPage,
  CustomerResponse,
  CustomerUpdateRequest,
  ResidentNoSearchRequest,
  UnmaskRequest,
} from './types'

/** 고객 목록 검색 조건 (Swagger 문서에서 생성: name, phone, page, size) */
export type CustomerSearchQuery = NonNullable<operations['getCustomers']['parameters']['query']>

/** 고객 목록 조회 (페이지 번호는 1부터) */
export function searchCustomers(query: CustomerSearchQuery): Promise<CustomerPage> {
  return api.get<CustomerPage>(`/api/customers${toQueryString(query)}`)
}

/** 실명번호로 고객 찾기: 실명번호가 주소·로그에 남지 않도록 POST 본문으로 전송 */
export function searchByResidentNo(residentNo: string): Promise<CustomerResponse> {
  const body: ResidentNoSearchRequest = { residentNo }
  return api.post<CustomerResponse>('/api/customers/resident-no-search', body)
}

/** 고객 등록 → 새 고객번호 (응답 201) */
export function registerCustomer(body: CustomerCreateRequest): Promise<number> {
  return api.post<number>('/api/customers', body)
}

/** 실명번호 원본 조회: 서버가 사유·직원·IP를 개인정보 접속기록에 저장한 뒤 원본을 응답 */
export function unmaskCustomer(customerId: number, reason: string): Promise<CustomerResponse> {
  const body: UnmaskRequest = { reason }
  return api.post<CustomerResponse>(`/api/customers/${customerId}/unmask`, body)
}

/** 고객 정보 수정 (고객명·연락처·이메일) */
export function updateCustomer(customerId: number, body: CustomerUpdateRequest): Promise<CustomerResponse> {
  return api.put<CustomerResponse>(`/api/customers/${customerId}`, body)
}

/** 고객 해지 (논리 삭제, 응답 204) */
export function closeCustomer(customerId: number): Promise<void> {
  return api.delete<void>(`/api/customers/${customerId}`)
}