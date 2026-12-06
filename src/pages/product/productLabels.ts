import type { ProductStatus, RepaymentMethod } from '../../api/types'

/** 등록 창의 상환방식 선택지 (목록에서는 서버가 보내 주는 repaymentMethodName을 그대로 표시) */
export const REPAYMENT_METHOD_OPTIONS: { value: RepaymentMethod; label: string }[] = [
  { value: 'EQUAL_PAYMENT', label: '원리금균등' },
  { value: 'EQUAL_PRINCIPAL', label: '원금균등' },
  { value: 'BULLET', label: '만기일시' },
]

export const PRODUCT_STATUS_COLORS: Record<ProductStatus, string> = {
  ACTIVE: 'green',
  INACTIVE: 'default',
}