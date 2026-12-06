import type { AccountStatus, ScheduleStatus } from '../../api/types'

export const ACCOUNT_STATUS_COLORS: Record<AccountStatus, string> = {
  ACTIVE: 'green',
  OVERDUE: 'red',
  PAID_OFF: 'default',
}

export const SCHEDULE_STATUS_COLORS: Record<ScheduleStatus, string> = {
  SCHEDULED: 'blue',
  PAID: 'green',
  OVERDUE: 'red',
}

export type AccountStatusFilter = AccountStatus | 'ALL'

export const ACCOUNT_STATUS_FILTER_OPTIONS: { value: AccountStatusFilter; label: string }[] = [
  { value: 'ALL', label: '전체' },
  { value: 'ACTIVE', label: '정상' },
  { value: 'OVERDUE', label: '연체' },
  { value: 'PAID_OFF', label: '완제' },
]