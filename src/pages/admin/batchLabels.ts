import type { BatchStatus } from '../../api/types'

export const BATCH_STATUS_COLORS: Record<BatchStatus, string> = {
  RUNNING: 'processing',
  SUCCESS: 'green',
  FAILED: 'red',
}

export const HISTORY_LIMIT_OPTIONS = [
  { value: 20, label: '최근 20건' },
  { value: 50, label: '최근 50건' },
]