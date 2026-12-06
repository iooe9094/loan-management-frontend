import type { FormInstance } from 'antd'
import { ApiError } from '../api/client'

/**
 * 서버의 입력값 검증 오류(fieldErrors)를 해당 입력칸 아래에 표시
 * @param aliases 서버 필드 이름 → 화면 입력칸 이름 (예: amountRangeValid → maxAmount)
 * @returns 표시했으면 true, 필드 오류가 아니면 false (호출한 쪽에서 알림으로 처리)
 */
export function applyFieldErrors(form: FormInstance, error: unknown, aliases: Record<string, string> = {}): boolean {
  if (!(error instanceof ApiError) || error.fieldErrors.length === 0) {
    return false
  }
  form.setFields(
    error.fieldErrors.map((fieldError) => ({
      name: aliases[fieldError.field] ?? fieldError.field,
      errors: [fieldError.message],
    })),
  )
  return true
}