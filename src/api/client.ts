/** 입력값 검증 오류 1건 (ErrorResponse.FieldError와 같은 모양) */
export type FieldError = {
  field: string
  message: string
}

/** 백엔드 오류 응답 (ErrorResponse와 같은 모양) */
export type ErrorBody = {
  code: string
  message: string
  errors: FieldError[]
}

/** API 호출 실패를 하나의 형식으로 표현 → 화면은 message만 보여 주면 됨 */
export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly fieldErrors: FieldError[]

  constructor(status: number, body: ErrorBody) {
    super(body.message)
    this.name = 'ApiError'
    this.status = status
    this.code = body.code
    this.fieldErrors = body.errors
  }
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

const CSRF_COOKIE = 'XSRF-TOKEN'
const CSRF_HEADER = 'X-XSRF-TOKEN'
const CSRF_INVALID = 'CSRF_TOKEN_INVALID'
const UNAUTHORIZED = 'UNAUTHORIZED'

const NETWORK_ERROR: ErrorBody = {
  code: 'NETWORK_ERROR',
  message: '서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.',
  errors: [],
}

const UNKNOWN_ERROR: ErrorBody = {
  code: 'UNKNOWN_ERROR',
  message: '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.',
  errors: [],
}

let unauthorizedHandler: (() => void) | null = null
let activityHandler: (() => void) | null = null

/** 로그인이 풀렸을 때(401 UNAUTHORIZED) 할 일 등록 → 로그인 화면으로 이동 */
export function setUnauthorizedHandler(handler: () => void): void {
  unauthorizedHandler = handler
}

/** 🆕 서버와 통신할 때마다 할 일 등록 → 세션 타이머를 다시 채움 (서버 세션도 이때 연장됨) */
export function setActivityHandler(handler: (() => void) | null): void {
  activityHandler = handler
}

function readCookie(name: string): string | null {
  const prefix = `${name}=`
  const found = document.cookie.split('; ').find((part) => part.startsWith(prefix))
  return found ? decodeURIComponent(found.substring(prefix.length)) : null
}

/** 오류 응답 본문을 ApiError로 변환 (본문이 JSON이 아니어도 안전하게 처리) */
async function toApiError(response: Response): Promise<ApiError> {
  try {
    const body = (await response.json()) as Partial<ErrorBody>
    return new ApiError(response.status, {
      code: body.code ?? UNKNOWN_ERROR.code,
      message: body.message ?? UNKNOWN_ERROR.message,
      errors: body.errors ?? [],
    })
  } catch {
    return new ApiError(response.status, UNKNOWN_ERROR)
  }
}

/** CSRF 토큰 발급: 응답 본문은 없고 XSRF-TOKEN 쿠키만 받음 */
export async function refreshCsrfToken(): Promise<void> {
  let response: Response
  try {
    response = await fetch('/api/auth/csrf', { credentials: 'same-origin' })
  } catch {
    throw new ApiError(0, NETWORK_ERROR)
  }
  if (!response.ok) {
    throw await toApiError(response)
  }
}

/** 쿠키에 토큰이 없으면(첫 실행, 로그인 직후) 먼저 발급받음 */
async function getCsrfToken(): Promise<string> {
  let token = readCookie(CSRF_COOKIE)
  if (!token) {
    await refreshCsrfToken()
    token = readCookie(CSRF_COOKIE)
  }
  if (!token) {
    throw new ApiError(0, {
      code: CSRF_INVALID,
      message: '보안 토큰을 받지 못했습니다. 화면을 새로고침해 주세요.',
      errors: [],
    })
  }
  return token
}

async function request<T>(method: Method, path: string, body?: unknown, retried = false): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }
  // 데이터를 바꾸는 요청에만 CSRF 토큰 첨부 (GET은 조회만 하므로 불필요)
  if (method !== 'GET') {
    headers[CSRF_HEADER] = await getCsrfToken()
  }

  let response: Response
  try {
    response = await fetch(path, {
      method,
      headers,
      credentials: 'same-origin',
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    // 서버가 꺼져 있거나 네트워크가 끊긴 경우
    throw new ApiError(0, NETWORK_ERROR)
  }

  // 🆕 서버가 응답했다 = 세션이 연장됐다 (401은 세션이 없으므로 제외)
  if (response.status !== 401) {
    activityHandler?.()
  }

  if (response.ok) {
    if (response.status === 204) {
      return undefined as T
    }
    return (await response.json()) as T
  }

  const error = await toApiError(response)

  // 토큰 오류: 새 토큰을 받아 한 번만 재시도 (무한 반복 방지)
  if (error.code === CSRF_INVALID && !retried) {
    await refreshCsrfToken()
    return request<T>(method, path, body, true)
  }

  // 로그인 풀림: 로그인 화면으로 (로그인 실패 LOGIN_FAILED는 제외)
  if (error.code === UNAUTHORIZED && unauthorizedHandler) {
    unauthorizedHandler()
  }

  throw error
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
}