import { toQueryString } from '../utils/query'
import { api } from './client'
import type { operations } from './schema'
import type {
  CustomerLoanStatisticsResponse,
  DashboardSummaryResponse,
  MonthlyTrendResponse,
  OverdueStatisticsResponse,
  ProductStatisticsResponse,
} from './types'

/** Swagger 문서에서 생성한 조회 조건 */
export type CustomerStatisticsQuery = NonNullable<operations['getCustomerLoanStatistics']['parameters']['query']>
export type MonthlyTrendQuery = NonNullable<operations['getMonthlyTrend']['parameters']['query']>
export type OverdueStatisticsQuery = NonNullable<operations['getOverdueStatistics']['parameters']['query']>

/** 여신 현황 요약 (기준일 = 영업일) */
export function getDashboardSummary(): Promise<DashboardSummaryResponse> {
  return api.get<DashboardSummaryResponse>('/api/statistics/summary')
}

/** 상품별 현황 + 합계 */
export function getProductStatistics(): Promise<ProductStatisticsResponse> {
  return api.get<ProductStatisticsResponse>('/api/statistics/products')
}

/** 고객별 잔액 순위 */
export function getCustomerStatistics(query: CustomerStatisticsQuery): Promise<CustomerLoanStatisticsResponse> {
  return api.get<CustomerLoanStatisticsResponse>(`/api/statistics/customers${toQueryString(query)}`)
}

/** 월별 추이 (from·to: YYYY-MM, 비우면 서버 기본 기간) */
export function getMonthlyTrend(query: MonthlyTrendQuery = {}): Promise<MonthlyTrendResponse> {
  return api.get<MonthlyTrendResponse>(`/api/statistics/monthly${toQueryString(query)}`)
}

/** 연체 구간별 현황 + 연체 계좌 목록 */
export function getOverdueStatistics(query: OverdueStatisticsQuery): Promise<OverdueStatisticsResponse> {
  return api.get<OverdueStatisticsResponse>(`/api/statistics/overdue${toQueryString(query)}`)
}