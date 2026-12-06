import type { OverdueBucket } from '../../api/types'
import { formatWon } from '../../utils/format'

/** 차트 축: 금액을 백만 원 단위로 (예: 50,000,000 → 50백만) */
export function toMillions(value: number): string {
  return `${Math.round(value / 1_000_000).toLocaleString()}백만`
}

/** 차트 말풍선: 원 단위 정확한 금액 */
export function tooltipWon(value: unknown): string {
  return typeof value === 'number' ? formatWon(value) : String(value ?? '')
}

/** 차트 말풍선: 건수 */
export function tooltipCount(value: unknown): string {
  return typeof value === 'number' ? `${value.toLocaleString()}건` : String(value ?? '')
}

/** 연체 구간 색상 (연체가 길수록 진하게) */
export const BUCKET_COLORS: Record<OverdueBucket, string> = {
  D1_29: '#faad14',
  D30_59: '#fa8c16',
  D60_89: '#fa541c',
  D90_OVER: '#cf1322',
}

/** 차트 기본 색상 (단말 테마색과 맞춤) */
export const CHART_COLORS = {
  primary: '#1f4e79',
  positive: '#389e0d',
  accent: '#fa8c16',
}