import type { components } from './schema'

/** Swagger 문서로 생성한 타입에 짧은 이름 붙이기 */
type Schemas = components['schemas']

export type LoginRequest = Schemas['LoginRequest']
export type LoginResponse = Schemas['LoginResponse']
export type StaffResponse = Schemas['StaffResponse']