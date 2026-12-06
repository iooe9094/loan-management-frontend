import { toQueryString } from '../utils/query'
import { api } from './client'
import type { operations } from './schema'
import type { CustomerPage } from './types'

/** 고객 목록 검색 조건 (Swagger 문서에서 생성: name, phone, page, size) */
export type CustomerSearchQuery = NonNullable<operations['getCustomers']['parameters']['query']>

/** 고객 목록 조회 (페이지 번호는 1부터) */
export function searchCustomers(query: CustomerSearchQuery): Promise<CustomerPage> {
  return api.get<CustomerPage>(`/api/customers${toQueryString(query)}`)
}