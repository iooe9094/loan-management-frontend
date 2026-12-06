import { useSyncExternalStore } from 'react'
import { getBusinessDate } from '../api/businessDate'
import type { BusinessDateResponse } from '../api/types'

/**
 * 영업일 공용 저장소
 * - 헤더와 업무 화면이 같은 영업일을 봄
 * - 영업일을 바꾸면 setBusinessDate()로 모든 화면에 바로 반영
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

function emit(): void {
  listeners.forEach((listener) => listener())
}

/** 서버에서 영업일을 다시 받아 저장소를 갱신 */
export async function refreshBusinessDate(): Promise<void> {
  current = await getBusinessDate()
  emit()
}

/** 영업일 변경 응답을 그대로 반영 (서버를 다시 부르지 않음) */
export function setBusinessDate(next: BusinessDateResponse): void {
  current = next
  emit()
}

/** 화면에서 영업일 꺼내 쓰기: const businessDate = useBusinessDate() */
export function useBusinessDate(): BusinessDateResponse | null {
  return useSyncExternalStore(subscribe, getSnapshot)
}