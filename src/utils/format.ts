import dayjs from 'dayjs'

const NUMBER_FORMAT = new Intl.NumberFormat('ko-KR')

/** 서버 날짜시간(2026-12-06T15:00:00) → 2026-12-06 15:00:00, 값이 없으면 null */
export function formatDateTime(value?: string | null): string | null {
  if (!value) {
    return null
  }
  return dayjs(value).format('YYYY-MM-DD HH:mm:ss')
}

/** 서버 날짜(2026-12-06) → 2026-12-06, 값이 없으면 null */
export function formatDate(value?: string | null): string | null {
  if (!value) {
    return null
  }
  return dayjs(value).format('YYYY-MM-DD')
}

/** 금액 → 1,000,000원 (화면 표시용, 계산은 서버에서) */
export function formatWon(value?: number | null): string {
  if (value === undefined || value === null) {
    return '-'
  }
  return `${NUMBER_FORMAT.format(value)}원`
}

/** 금리 → 5.50% */
export function formatRate(value?: number | null): string {
  if (value === undefined || value === null) {
    return '-'
  }
  return `${value.toFixed(2)}%`
}