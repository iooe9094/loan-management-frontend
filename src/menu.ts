export type Screen = {
  code: string
  title: string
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
      { code: '1100', title: '고객 조회' },
      { code: '1200', title: '고객 등록' },
    ],
  },
  {
    key: 'product',
    title: '상품관리',
    screens: [
      { code: '2100', title: '대출상품 관리' },
    ],
  },
  {
    key: 'loan',
    title: '여신',
    screens: [
      { code: '3100', title: '대출 신청' },
      { code: '3200', title: '신청 심사' },
      { code: '3300', title: '대출 실행' },
    ],
  },
  {
    key: 'account',
    title: '계좌·상환',
    screens: [
      { code: '4100', title: '대출계좌 조회' },
      { code: '4200', title: '상환 처리' },
    ],
  },
  {
    key: 'statistics',
    title: '통계',
    screens: [
      { code: '8100', title: '여신 현황' },
      { code: '8200', title: '연체 현황' },
    ],
  },
  {
    key: 'admin',
    title: '관리',
    screens: [
      { code: '9100', title: '영업일 관리' },
      { code: '9200', title: '배치 실행·이력' },
      { code: '9300', title: '개인정보 접속기록' },
    ],
  },
]

export const ALL_SCREENS: Screen[] = MENU_GROUPS.flatMap((group) => group.screens)

/** 화면번호로 화면 찾기 (없는 번호면 undefined) */
const SCREEN_BY_CODE = new Map(ALL_SCREENS.map((screen) => [screen.code, screen]))

export function findScreen(code: string): Screen | undefined {
  return SCREEN_BY_CODE.get(code)
}