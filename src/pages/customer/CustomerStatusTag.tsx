import { Tag } from 'antd'

/** 고객 상태 표시 (모르는 값이면 서버 값을 그대로 표시) */
const STATUS_TAGS: Record<string, { color: string; label: string }> = {
  ACTIVE: { color: 'green', label: '정상' },
  CLOSED: { color: 'default', label: '해지' },
}

type Props = {
  status?: string
}

function CustomerStatusTag({ status }: Props) {
  if (!status) {
    return '-'
  }
  const tag = STATUS_TAGS[status]
  return tag ? <Tag color={tag.color}>{tag.label}</Tag> : <Tag>{status}</Tag>
}

export default CustomerStatusTag