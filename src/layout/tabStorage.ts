import { findScreen } from '../menu'

export type TabState = {
  openCodes: string[]
  activeCode: string | null
}

const STORAGE_KEY = 'loan.mdi-tabs'
const EMPTY: TabState = { openCodes: [], activeCode: null }

type SavedTabs = TabState & { owner: string }

/**
 * 새로고침 시 탭 복원
 * - 화면번호만 저장 (업무 데이터는 저장하지 않음)
 * - owner(직원 ID + 로그인 시각)가 같을 때만 복원 → 재로그인·다른 직원이면 빈 화면
 */
export function loadTabs(owner: string): TabState {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<SavedTabs> | null
    if (!saved || saved.owner !== owner || !Array.isArray(saved.openCodes)) {
      return EMPTY
    }
    // 저장된 값을 그대로 믿지 않고, 실제 있는 화면번호만 남김
    const openCodes = saved.openCodes.filter(
      (code): code is string => typeof code === 'string' && findScreen(code) !== undefined,
    )
    const activeCode =
      typeof saved.activeCode === 'string' && openCodes.includes(saved.activeCode)
        ? saved.activeCode
        : (openCodes[0] ?? null)
    return { openCodes, activeCode }
  } catch {
    return EMPTY
  }
}

export function saveTabs(owner: string, tabs: TabState): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ owner, ...tabs }))
  } catch {
    // 저장에 실패해도 화면 사용에는 문제 없음 (새로고침 시 복원만 안 됨)
  }
}