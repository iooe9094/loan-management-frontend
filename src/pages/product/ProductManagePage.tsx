import { useCallback, useEffect, useRef, useState } from 'react'
import { App, Button, Card, Segmented, Space, Table } from 'antd'
import type { TableProps } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { changeProductStatus, getProducts } from '../../api/products'
import type { LoanProductResponse, ProductStatus } from '../../api/types'
import { toErrorMessage } from '../../utils/error'
import { formatDate, formatRate, formatWon } from '../../utils/format'
import ProductCreateModal from './ProductCreateModal'
import ProductStatusTag from './ProductStatusTag'

type StatusFilter = ProductStatus | 'ALL'

const FILTERS: { label: string; value: StatusFilter }[] = [
  { label: '전체', value: 'ALL' },
  { label: '판매중', value: 'ACTIVE' },
  { label: '판매중지', value: 'INACTIVE' },
]

function ProductManagePage() {
  const { message, modal } = App.useApp()
  const [filter, setFilter] = useState<StatusFilter>('ALL')
  const [products, setProducts] = useState<LoanProductResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [createOpen, setCreateOpen] = useState(false)

  // 늦게 도착한 이전 응답 무시 (필터를 빠르게 바꿀 때)
  const requestSeq = useRef(0)

  const request = useCallback(
    (next: StatusFilter) => {
      const seq = ++requestSeq.current
      getProducts(next === 'ALL' ? undefined : next)
        .then((list) => {
          if (seq === requestSeq.current) {
            setProducts(list)
          }
        })
        .catch((error: unknown) => {
          if (seq === requestSeq.current) {
            message.error(toErrorMessage(error))
          }
        })
        .finally(() => {
          if (seq === requestSeq.current) {
            setLoading(false)
          }
        })
    },
    [message],
  )

  useEffect(() => {
    request('ALL')
  }, [request])

  const changeFilter = (next: StatusFilter) => {
    setFilter(next)
    setLoading(true)
    request(next)
  }

  const reload = () => {
    setLoading(true)
    request(filter)
  }

  const handleChangeStatus = (product: LoanProductResponse) => {
    const stopping = product.status === 'ACTIVE'
    const next: ProductStatus = stopping ? 'INACTIVE' : 'ACTIVE'
    modal.confirm({
      title: stopping ? '판매 중지' : '판매 재개',
      content: stopping
        ? `${product.productName ?? ''} 상품의 판매를 중지합니다. 판매중지 상품으로는 새 대출 신청을 받을 수 없습니다.`
        : `${product.productName ?? ''} 상품의 판매를 다시 시작합니다.`,
      okText: stopping ? '판매 중지' : '판매 재개',
      okButtonProps: { danger: stopping },
      cancelText: '취소',
      onOk: async () => {
        if (product.productId === undefined) {
          return
        }
        try {
          await changeProductStatus(product.productId, next)
          message.success(stopping ? '판매를 중지했습니다.' : '판매를 재개했습니다.')
          reload()
        } catch (error) {
          message.error(toErrorMessage(error))
        }
      },
    })
  }

  const columns: TableProps<LoanProductResponse>['columns'] = [
    { title: '상품코드', dataIndex: 'productCode', width: 120 },
    { title: '상품명', dataIndex: 'productName', ellipsis: true },
    {
      title: '금리(연)',
      dataIndex: 'interestRate',
      width: 90,
      align: 'right',
      className: 'numeric',
      render: (value?: number) => formatRate(value),
    },
    {
      title: '대출금액',
      key: 'amount',
      width: 260,
      align: 'right',
      className: 'numeric',
      render: (_, product) => `${formatWon(product.minAmount)} ~ ${formatWon(product.maxAmount)}`,
    },
    {
      title: '기간',
      key: 'term',
      width: 120,
      align: 'center',
      render: (_, product) => `${product.minTermMonths ?? '-'} ~ ${product.maxTermMonths ?? '-'}개월`,
    },
    { title: '상환방식', dataIndex: 'repaymentMethodName', width: 110, align: 'center' },
    {
      title: '상태',
      key: 'status',
      width: 90,
      align: 'center',
      render: (_, product) => <ProductStatusTag product={product} />,
    },
    {
      title: '등록일',
      dataIndex: 'createdAt',
      width: 110,
      align: 'center',
      render: (value?: string) => formatDate(value) ?? '-',
    },
    {
      title: '관리',
      key: 'action',
      width: 100,
      align: 'center',
      render: (_, product) => (
        <Button
          size="small"
          danger={product.status === 'ACTIVE'}
          onClick={() => handleChangeStatus(product)}
        >
          {product.status === 'ACTIVE' ? '판매 중지' : '판매 재개'}
        </Button>
      ),
    },
  ]

  return (
    <div className="screen">
      <Card
        size="small"
        title="대출상품 목록"
        extra={
          <Space>
            <Segmented<StatusFilter> size="small" options={FILTERS} value={filter} onChange={changeFilter} />
            <Button type="primary" size="small" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>
              상품 등록
            </Button>
          </Space>
        }
      >
        <Table<LoanProductResponse>
          size="small"
          bordered
          rowKey="productId"
          columns={columns}
          dataSource={products}
          loading={loading}
          pagination={{ pageSize: 10, showTotal: (total) => `총 ${total}개` }}
        />
      </Card>

      {createOpen && (
        <ProductCreateModal
          onCancel={() => setCreateOpen(false)}
          onSaved={() => {
            setCreateOpen(false)
            reload()
          }}
        />
      )}
    </div>
  )
}

export default ProductManagePage