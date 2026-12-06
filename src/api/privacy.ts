import { toQueryString } from '../utils/query'
import { api } from './client'
import type { paths } from './schema'
import type { PrivacyAccessLogResponse } from './types'

/** 접속기록 조회 조건 (Swagger 문서에서 생성, 주소로 바로 찾음) */
export type AccessLogQuery = NonNullable<paths['/api/privacy/access-logs']['get']['parameters']['query']>

/** 개인정보 접속기록 (최근 순) */
export function getAccessLogs(query: AccessLogQuery): Promise<PrivacyAccessLogResponse[]> {
  return api.get<PrivacyAccessLogResponse[]>(`/api/privacy/access-logs${toQueryString(query)}`)
}