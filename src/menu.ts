export type Screen = {
  code: string
  title: string
  path: string
}

export type MenuGroup = {
  key: string
  title: string
  screens: Screen[]
}

export const MENU_GROUPS: MenuGroup[] = [
  {
    key: 'customer',
    title: '고객관리',
    screens: [
      { code: '1100', title: '고객 조회', path: '/customers' },
      { code: '1200', title: '고객 등록', path: '/customers/new' },
    ],
  },
  {
    key: 'product',
    title: '상품관리',
    screens: [
      { code: '2100', title: '대출상품 관리', path: '/products' },
    ],
  },
  {
    key: 'loan',
    title: '여신',
    screens: [
      { code: '3100', title: '대출 신청', path: '/applications/new' },
      { code: '3200', title: '신청 심사', path: '/applications/review' },
      { code: '3300', title: '대출 실행', path: '/loans/execute' },
    ],
  },
  {
    key: 'account',
    title: '계좌·상환',
    screens: [
      { code: '4100', title: '대출계좌 조회', path: '/accounts' },
      { code: '4200', title: '상환 처리', path: '/repayments' },
    ],
  },
  {
    key: 'statistics',
    title: '통계',
    screens: [
      { code: '8100', title: '여신 현황', path: '/statistics/dashboard' },
      { code: '8200', title: '연체 현황', path: '/statistics/overdue' },
    ],
  },
  {
    key: 'admin',
    title: '관리',
    screens: [
      { code: '9100', title: '영업일 관리', path: '/admin/business-date' },
      { code: '9200', title: '배치 실행·이력', path: '/admin/batch' },
      { code: '9300', title: '개인정보 접속기록', path: '/admin/privacy-logs' },
    ],
  },
]

export const ALL_SCREENS: Screen[] = MENU_GROUPS.flatMap((group) => group.screens)