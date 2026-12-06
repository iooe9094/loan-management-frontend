import { useRef, useState } from 'react'
import { Select } from 'antd'
import { searchCustomers } from '../api/customers'
import type { CustomerResponse } from '../api/types'
import { formatDate } from '../utils/format'

type Option = {
  value: number
  label: string
}

type Props = {
  /** Form.Item이 자동으로 넣어 주는 값 (고객번호) */
  value?: number | null
  onChange?: (value: number | null) => void
  placeholder?: string
  /** 해지 고객도 보여 줄지 (조회 화면용) */
  includeClosed?: boolean
}

/** 입력을 멈추고 이 시간이 지나면 검색 (글자마다 서버를 부르지 않게) */
const SEARCH_DELAY_MS = 300

function toOption(customer: CustomerResponse & { customerId: number }): Option {
  return {
    value: customer.customerId,
    label: `${customer.customerName ?? ''} (고객번호 ${customer.customerId}) · ${formatDate(customer.birthDate) ?? '-'}`,
  }
}

/** 고객명으로 검색해서 고르는 선택칸 → 값은 고객번호 */
function CustomerSelect({ value, onChange, placeholder = '고객명을 입력해 검색', includeClosed = false }: Props) {
  const [options, setOptions] = useState<Option[]>([])
  const [loading, setLoading] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const requestSeq = useRef(0)

  const handleSearch = (keyword: string) => {
    window.clearTimeout(timer.current)
    const name = keyword.trim()
    if (!name) {
      return
    }
    timer.current = window.setTimeout(() => {
      const seq = ++requestSeq.current
      setLoading(true)
      searchCustomers({ name, page: 1, size: 20 })
        .then((page) => {
          if (seq !== requestSeq.current) {
            return
          }
          const customers = (page.content ?? []).filter(
            (customer): customer is CustomerResponse & { customerId: number } =>
              customer.customerId !== undefined && (includeClosed || customer.status !== 'CLOSED'),
          )
          setOptions(customers.map(toOption))
        })
        .catch(() => {
          if (seq === requestSeq.current) {
            setOptions([])
          }
        })
        .finally(() => {
          if (seq === requestSeq.current) {
            setLoading(false)
          }
        })
    }, SEARCH_DELAY_MS)
  }

  return (
    <Select<number>
      showSearch
      allowClear
      value={value ?? undefined}
      placeholder={placeholder}
      filterOption={false}
      onSearch={handleSearch}
      onChange={(selected) => onChange?.(selected ?? null)}
      options={options}
      loading={loading}
      notFoundContent={loading ? '검색 중...' : '고객명을 입력하세요'}
    />
  )
}

export default CustomerSelect