import { api } from './client'
import type { BusinessDateChangeRequest, BusinessDateResponse } from './types'

/** 현재 영업일 */
export function getBusinessDate(): Promise<BusinessDateResponse> {
  return api.get<BusinessDateResponse>('/api/business-date')
}

/** 영업일 변경 (현재 영업일 이후로만, 형식 YYYY-MM-DD) */
export function changeBusinessDate(businessDate: string): Promise<BusinessDateResponse> {
  const body: BusinessDateChangeRequest = { businessDate }
  return api.put<BusinessDateResponse>('/api/business-date', body)
}