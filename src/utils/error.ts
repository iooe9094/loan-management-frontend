import { ApiError } from '../api/client'

/** 오류를 화면에 띄울 문구로 변환 (서버 문구 우선) */
export function toErrorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : '처리 중 오류가 발생했습니다.'
}