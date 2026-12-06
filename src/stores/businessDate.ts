import { useSyncExternalStore } from 'react'
import { api } from '../api/client'
import type { BusinessDateResponse } from '../api/types'

/**
 * 영업일 공용 저장소
 * - 헤더와 업무 화면이 같은 영업일을 봄
 * - 영업일 관리 화면(F8)에서 날짜를 바꾸면 refreshBusinessDate()만 부르면 모든 화면에 반영됨
 */
let current: BusinessDateResponse | null = null
const listeners = new Set<() => void>()

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot(): BusinessDateResponse | null {
  return current
}

/** 서버에서 영업일을 다시 받아 저장소를 갱신 */
export async function refreshBusinessDate(): Promise<void> {
  current = await api.get<BusinessDateResponse>('/api/business-date')
  listeners.forEach((listener) => listener())
}

/** 화면에서 영업일 꺼내 쓰기: const businessDate = useBusinessDate() */
export function useBusinessDate(): BusinessDateResponse | null {
  return useSyncExternalStore(subscribe, getSnapshot)
}