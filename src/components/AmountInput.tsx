import { InputNumber } from 'antd'

type Props = {
  value?: number | null
  onChange?: (value: number | null) => void
  placeholder?: string
}

const COMMA = /\B(?=(\d{3})+(?!\d))/g

/** 금액 입력칸: 천 단위 쉼표, 원 단위 정수만 */
function AmountInput({ value, onChange, placeholder }: Props) {
  return (
    <InputNumber<number>
      className="number-input"
      value={value}
      onChange={onChange}
      min={0}
      precision={0}
      suffix="원"
      placeholder={placeholder}
      formatter={(input) => (input === undefined ? '' : `${input}`.replace(COMMA, ','))}
      parser={(input) => Number((input ?? '').replace(/[^\d]/g, ''))}
    />
  )
}

export default AmountInput