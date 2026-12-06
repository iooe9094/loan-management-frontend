import dayjs from 'dayjs'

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