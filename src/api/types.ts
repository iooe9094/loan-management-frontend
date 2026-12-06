import type { components } from './schema'

/** Swagger 문서로 생성한 타입에 짧은 이름 붙이기 */
type Schemas = components['schemas']

// 인증
export type LoginRequest = Schemas['LoginRequest']
export type LoginResponse = Schemas['LoginResponse']
export type StaffResponse = Schemas['StaffResponse']

// 영업일
export type BusinessDateResponse = Schemas['BusinessDateResponse']
export type BusinessDateChangeRequest = Schemas['BusinessDateChangeRequest']

// 배치
export type BatchRunResponse = Schemas['BatchRunResponse']
export type BatchJobHistoryResponse = Schemas['BatchJobHistoryResponse']
export type BatchStatus = NonNullable<BatchJobHistoryResponse['status']>

// 고객
export type CustomerResponse = Schemas['CustomerResponse']
export type CustomerPage = Schemas['PageResponseCustomerResponse']
export type CustomerCreateRequest = Schemas['CustomerCreateRequest']
export type CustomerUpdateRequest = Schemas['CustomerUpdateRequest']
export type ResidentNoSearchRequest = Schemas['ResidentNoSearchRequest']
export type UnmaskRequest = Schemas['UnmaskRequest']

// 대출상품
export type LoanProductResponse = Schemas['LoanProductResponse']
export type LoanProductCreateRequest = Schemas['LoanProductCreateRequest']
export type ProductStatus = Schemas['ProductStatusChangeRequest']['status']
export type RepaymentMethod = Schemas['LoanProductCreateRequest']['repaymentMethod']

// 대출 신청·심사
export type LoanApplicationResponse = Schemas['LoanApplicationResponse']
export type LoanApplicationPage = Schemas['PageResponseLoanApplicationResponse']
export type LoanApplicationCreateRequest = Schemas['LoanApplicationCreateRequest']
export type LoanApplicationHistoryResponse = Schemas['LoanApplicationHistoryResponse']
export type ApplicationStatus = NonNullable<LoanApplicationResponse['status']>
export type ApproveRequest = Schemas['ApproveRequest']
export type ReasonRequest = Schemas['ReasonRequest']
export type ReviewStartRequest = Schemas['ReviewStartRequest']

// 대출 실행·계좌
export type ExecuteRequest = Schemas['ExecuteRequest']
export type LoanAccountResponse = Schemas['LoanAccountResponse']
export type LoanAccountDetailResponse = Schemas['LoanAccountDetailResponse']
export type LoanAccountPage = Schemas['PageResponseLoanAccountResponse']
export type AccountStatus = NonNullable<LoanAccountResponse['status']>
export type RepaymentScheduleResponse = Schemas['RepaymentScheduleResponse']
export type ScheduleStatus = NonNullable<RepaymentScheduleResponse['status']>

// 상환
export type RepaymentRequest = Schemas['RepaymentRequest']
export type RepaymentResultResponse = Schemas['RepaymentResultResponse']
export type RepaymentTransactionResponse = Schemas['RepaymentTransactionResponse']
export type RepaymentDueResponse = Schemas['RepaymentDueResponse']

// 통계
export type DashboardSummaryResponse = Schemas['DashboardSummaryResponse']
export type StatusCountResponse = Schemas['StatusCountResponse']
export type ProductStatisticsResponse = Schemas['ProductStatisticsResponse']
export type ProductStatisticsRow = Schemas['ProductStatisticsRow']
export type CustomerLoanStatisticsResponse = Schemas['CustomerLoanStatisticsResponse']
export type CustomerLoanRow = Schemas['CustomerLoanRow']
export type MonthlyTrendResponse = Schemas['MonthlyTrendResponse']
export type MonthlyTrend = Schemas['MonthlyTrend']
export type OverdueStatisticsResponse = Schemas['OverdueStatisticsResponse']
export type OverdueBucketRow = Schemas['OverdueBucketRow']
export type OverdueAccountRow = Schemas['OverdueAccountRow']
export type OverdueBucket = NonNullable<OverdueBucketRow['bucket']>

// 개인정보 접속기록
export type PrivacyAccessLogResponse = Schemas['PrivacyAccessLogResponse']