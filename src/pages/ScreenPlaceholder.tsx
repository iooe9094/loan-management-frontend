import { Card, Input, Typography } from 'antd'
import type { Screen } from '../menu'

type Props = {
  screen: Screen
}

function ScreenPlaceholder({ screen }: Props) {
  return (
    <Card size="small" title={`[${screen.code}] ${screen.title}`}>
      <Typography.Paragraph type="secondary">준비 중인 화면입니다.</Typography.Paragraph>
      <Input placeholder="탭 상태 유지 확인용 입력칸" className="placeholder-input" />
    </Card>
  )
}

export default ScreenPlaceholder