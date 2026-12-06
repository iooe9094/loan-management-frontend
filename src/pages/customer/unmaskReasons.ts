/** 원본 조회 사유 (실무에서는 사유 코드로 관리해 감사·통계에 활용) */
export const UNMASK_REASONS = [
  '대출 신청 서류 대조',
  '고객 본인 확인 (창구)',
  '고객 정보 변경',
  '민원 처리',
  '기타',
] as const

export type UnmaskReason = (typeof UNMASK_REASONS)[number]

/** 이 사유를 고르면 상세 사유가 필수 */
export const OTHER_REASON: UnmaskReason = '기타'