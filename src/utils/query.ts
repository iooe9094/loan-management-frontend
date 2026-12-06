type QueryValue = string | number | boolean | null | undefined

/** { name: '김', page: 1 } → '?name=%EA%B9%80&page=1' (값이 없는 항목은 뺌) */
export function toQueryString(params: Record<string, QueryValue>): string {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.append(key, String(value))
    }
  })
  const text = search.toString()
  return text ? `?${text}` : ''
}