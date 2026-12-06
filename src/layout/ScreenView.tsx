import { Suspense, lazy } from 'react'
import { Spin } from 'antd'
import type { Screen } from '../menu'

// 화면별 코드 분할: 화면을 처음 열 때 그 화면의 코드만 내려받음
const CustomerSearchPage = lazy(() => import('../pages/customer/CustomerSearchPage'))
const CustomerRegisterPage = lazy(() => import('../pages/customer/CustomerRegisterPage'))
const ProductManagePage = lazy(() => import('../pages/product/ProductManagePage'))
const LoanApplyPage = lazy(() => import('../pages/application/LoanApplyPage'))
const ApplicationReviewPage = lazy(() => import('../pages/application/ApplicationReviewPage'))
const LoanExecutePage = lazy(() => import('../pages/application/LoanExecutePage'))
const AccountSearchPage = lazy(() => import('../pages/account/AccountSearchPage'))
const RepaymentPage = lazy(() => import('../pages/repayment/RepaymentPage'))
const DashboardPage = lazy(() => import('../pages/statistics/DashboardPage'))
const OverdueStatusPage = lazy(() => import('../pages/statistics/OverdueStatusPage'))
const BusinessDatePage = lazy(() => import('../pages/admin/BusinessDatePage'))
const BatchPage = lazy(() => import('../pages/admin/BatchPage'))
const PrivacyAccessLogPage = lazy(() => import('../pages/admin/PrivacyAccessLogPage'))

type Props = {
  screen: Screen
}

/** 화면번호 → 실제 화면 */
function ScreenContent({ screen }: Props) {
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
    case '9300':
      return <PrivacyAccessLogPage />
    default:
      return null
  }
}

function ScreenView({ screen }: Props) {
  return (
    <Suspense
      fallback={
        <div className="panel-loading">
          <Spin />
        </div>
      }
    >
      <ScreenContent screen={screen} />
    </Suspense>
  )
}

export default ScreenView