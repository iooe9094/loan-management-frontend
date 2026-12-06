/** 화면 입력 형식: 앞 6자리-뒤 7자리 */
export const RESIDENT_NO_PATTERN = /^\d{6}-\d{7}$/

/** 숫자만 남기고 6자리 뒤에 하이픈 자동 입력 (최대 13자리) */
export function formatResidentNo(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 13)
  return digits.length > 6 ? `${digits.slice(0, 6)}-${digits.slice(6)}` : digits
}