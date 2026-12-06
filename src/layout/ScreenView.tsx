import type { Screen } from '../menu'
import CustomerSearchPage from '../pages/customer/CustomerSearchPage'
import ScreenPlaceholder from '../pages/ScreenPlaceholder'

type Props = {
  screen: Screen
}

/** 화면번호 → 실제 화면 연결 (화면을 만들 때마다 case를 하나씩 추가) */
function ScreenView({ screen }: Props) {
  switch (screen.code) {
    case '1100':
      return <CustomerSearchPage />
    default:
      return <ScreenPlaceholder screen={screen} />
  }
}

export default ScreenView