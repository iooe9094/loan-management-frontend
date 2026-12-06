import { Card, Typography } from 'antd'
import type { Screen } from '../menu'

type Props = {
  screen: Screen
}

function ScreenPlaceholder({ screen }: Props) {
  return (
    <Card size="small" title={`[${screen.code}] ${screen.title}`}>
      <Typography.Text type="secondary">준비 중인 화면입니다.</Typography.Text>
    </Card>
  )
}

export default ScreenPlaceholder