import { Tag } from 'antd'
import type { ApplicationStatus } from '../../api/types'
import { APPLICATION_STATUS_COLORS } from './applicationLabels'

type Props = {
  status?: ApplicationStatus
  statusName?: string
}

/** 신청 상태: 색상은 코드값으로, 글자는 서버가 보낸 이름으로 */
function ApplicationStatusTag({ status, statusName }: Props) {
  if (!status) {
    return '-'
  }
  return <Tag color={APPLICATION_STATUS_COLORS[status]}>{statusName ?? status}</Tag>
}

export default ApplicationStatusTag