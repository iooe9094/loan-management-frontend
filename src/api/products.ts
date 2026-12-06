import { toQueryString } from '../utils/query'
import { api } from './client'
import type { LoanProductCreateRequest, LoanProductResponse, ProductStatus } from './types'

/** 상품 목록 (상태를 주면 해당 상태만, 페이지 없이 전체) */
export function getProducts(status?: ProductStatus): Promise<LoanProductResponse[]> {
  return api.get<LoanProductResponse[]>(`/api/products${toQueryString({ status })}`)
}

/** 상품 등록 (응답 내용은 화면에서 쓰지 않음 → 목록을 다시 조회) */
export function registerProduct(body: LoanProductCreateRequest): Promise<unknown> {
  return api.post<unknown>('/api/products', body)
}

/** 판매 상태 변경 */
export function changeProductStatus(productId: number, status: ProductStatus): Promise<unknown> {
  return api.patch<unknown>(`/api/products/${productId}/status`, { status })
}