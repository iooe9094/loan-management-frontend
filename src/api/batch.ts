import { toQueryString } from '../utils/query'
import { api } from './client'
import type { operations } from './schema'
import type { BatchJobHistoryResponse, BatchRunResponse } from './types'

/** 배치 이력 조회 조건 (Swagger 문서에서 생성: jobName, limit) */
export type BatchHistoryQuery = NonNullable<operations['getHistories']['parameters']['query']>

/** 연체 배치 수동 실행 (기준일 = 현재 영업일) */
export function runOverdueBatch(): Promise<BatchRunResponse> {
  return api.post<BatchRunResponse>('/api/batch/overdue')
}

/** 최근 배치 이력 */
export function getBatchHistories(query: BatchHistoryQuery): Promise<BatchJobHistoryResponse[]> {
  return api.get<BatchJobHistoryResponse[]>(`/api/batch/histories${toQueryString(query)}`)
}