import type { Screen } from '../menu'
import AccountSearchPage from '../pages/account/AccountSearchPage'
import BatchPage from '../pages/admin/BatchPage'
import BusinessDatePage from '../pages/admin/BusinessDatePage'
import ApplicationReviewPage from '../pages/application/ApplicationReviewPage'
import LoanApplyPage from '../pages/application/LoanApplyPage'
import LoanExecutePage from '../pages/application/LoanExecutePage'
import CustomerRegisterPage from '../pages/customer/CustomerRegisterPage'
import CustomerSearchPage from '../pages/customer/CustomerSearchPage'
import ProductManagePage from '../pages/product/ProductManagePage'
import RepaymentPage from '../pages/repayment/RepaymentPage'
import ScreenPlaceholder from '../pages/ScreenPlaceholder'
import DashboardPage from '../pages/statistics/DashboardPage'
import OverdueStatusPage from '../pages/statistics/OverdueStatusPage'

type Props = {
  screen: Screen
}

/** 화면번호 → 실제 화면 연결 (화면을 만들 때마다 case를 하나씩 추가) */
function ScreenView({ screen }: Props) {
  switch (screen.code) {
    case '1100':
      return <CustomerSearchPage />
    case '1200':
      return <CustomerRegisterPage />
    case '2100':
      return <ProductManagePage />
    case '3100':
      return <LoanApplyPage />
    case '3200':
      return <ApplicationReviewPage />
    case '3300':
      return <LoanExecutePage />
    case '4100':
      return <AccountSearchPage />
    case '4200':
      return <RepaymentPage />
    case '8100':
      return <DashboardPage />
    case '8200':
      return <OverdueStatusPage />
    case '9100':
      return <BusinessDatePage />
    case '9200':
      return <BatchPage />
    default:
      return <ScreenPlaceholder screen={screen} />
  }
}

export default ScreenView