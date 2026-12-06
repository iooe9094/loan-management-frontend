import { Tag } from 'antd'
import type { LoanProductResponse } from '../../api/types'
import { PRODUCT_STATUS_COLORS } from './productLabels'

type Props = {
  product: LoanProductResponse
}

/** 판매 상태: 색상은 코드값으로, 글자는 서버가 보낸 이름(statusName)으로 */
function ProductStatusTag({ product }: Props) {
  if (!product.status) {
    return '-'
  }
  return <Tag color={PRODUCT_STATUS_COLORS[product.status]}>{product.statusName ?? product.status}</Tag>
}

export default ProductStatusTag