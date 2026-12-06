import type { ApplicationStatus } from '../../api/types'

export const APPLICATION_STATUS_COLORS: Record<ApplicationStatus, string> = {
  RECEIVED: 'blue',
  REVIEWING: 'gold',
  APPROVED: 'green',
  REJECTED: 'red',
  CANCELLED: 'default',
  EXECUTED: 'purple',
}

export type StatusFilter = ApplicationStatus | 'ALL'

/** 검색 조건의 상태 선택지 (목록의 상태 표시는 서버가 보낸 statusName 사용) */
export const STATUS_FILTER_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'ALL', label: '전체' },
  { value: 'RECEIVED', label: '접수' },
  { value: 'REVIEWING', label: '심사중' },
  { value: 'APPROVED', label: '승인' },
  { value: 'REJECTED', label: '거절' },
  { value: 'CANCELLED', label: '취소' },
  { value: 'EXECUTED', label: '실행완료' },
]

export type ReviewAction = 'review' | 'approve' | 'reject' | 'cancel'

export const REVIEW_ACTIONS: Record<
  ReviewAction,
  { title: string; okText: string; danger: boolean; success: string; description: string }
> = {
  review: {
    title: '심사 시작',
    okText: '심사 시작',
    danger: false,
    success: '심사를 시작했습니다.',
    description: '접수된 신청의 심사를 시작합니다. 의견은 선택입니다.',
  },
  approve: {
    title: '승인',
    okText: '승인',
    danger: false,
    success: '신청을 승인했습니다.',
    description: '승인금액은 신청금액을 넘을 수 없습니다. 승인 후 대출 실행 [3300] 화면에서 실행할 수 있습니다.',
  },
  reject: {
    title: '거절',
    okText: '거절',
    danger: true,
    success: '신청을 거절했습니다.',
    description: '거절 사유는 처리 이력에 남습니다.',
  },
  cancel: {
    title: '신청 취소',
    okText: '신청 취소',
    danger: true,
    success: '신청을 취소했습니다.',
    description: '고객 요청 등으로 신청을 취소합니다. 취소 사유는 처리 이력에 남습니다.',
  },
}

/** 상태별로 할 수 있는 처리 (백엔드 상태 전이 규칙과 같음) */
export const ACTIONS_BY_STATUS: Partial<Record<ApplicationStatus, ReviewAction[]>> = {
  RECEIVED: ['review', 'cancel'],
  REVIEWING: ['approve', 'reject', 'cancel'],
}

/** 다른 직원이 먼저 처리해서 상태가 바뀐 경우의 서버 오류 */
export const CONFLICT_CODES = ['APPLICATION_STATUS_CHANGED', 'INVALID_STATUS_TRANSITION']