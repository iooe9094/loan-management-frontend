import { Tag } from 'antd'

type Props<T extends string> = {
  /** 코드값 (예: OVERDUE) */
  code?: T
  /** 서버가 보낸 이름 (예: 연체) */
  name?: string
  /** 코드값 → 색상 */
  colors: Record<T, string>
}

/** 코드값 상태 표시: 색상은 코드값으로, 글자는 서버가 보낸 이름으로 */
function CodeTag<T extends string>({ code, name, colors }: Props<T>) {
  if (!code) {
    return '-'
  }
  return <Tag color={colors[code]}>{name ?? code}</Tag>
}

export default CodeTag