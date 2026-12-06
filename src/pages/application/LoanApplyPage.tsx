import { useEffect, useState } from 'react'
import { App, Button, Card, Descriptions, Form, Input, InputNumber, Select, Typography } from 'antd'
import type { FormRule } from 'antd'
import { CheckCircleFilled, SendOutlined } from '@ant-design/icons'
import { applyLoan } from '../../api/applications'
import { ApiError } from '../../api/client'
import { getProducts } from '../../api/products'
import type { LoanProductResponse } from '../../api/types'
import AmountInput from '../../components/AmountInput'
import CustomerSelect from '../../components/CustomerSelect'
import { toErrorMessage } from '../../utils/error'
import { formatRate, formatWon } from '../../utils/format'
import { applyFieldErrors } from '../../utils/formErrors'

type FormValues = {
  customerId: number
  productId: number
  requestedAmount: number
  termMonths: number
  annualIncome: number
  loanPurpose: string
}

/** 서버 업무 오류 → 해당 입력칸 */
const ERROR_FIELDS: Record<string, keyof FormValues> = {
  CUSTOMER_NOT_FOUND: 'customerId',
  PRODUCT_NOT_FOUND: 'productId',
  PRODUCT_NOT_ON_SALE: 'productId',
  AMOUNT_OUT_OF_RANGE: 'requestedAmount',
  TERM_OUT_OF_RANGE: 'termMonths',
}

const MAX_TERM_MONTHS = 480

/** 선택한 상품의 범위 안인지 검사 (서버도 같은 검사를 함) */
function withinRange(min: number | undefined, max: number | undefined, message: string): FormRule {
  return {
    validator(_, value?: number | null) {
      if (value === undefined || value === null || min === undefined || max === undefined) {
        return Promise.resolve()
      }
      return value >= min && value <= max ? Promise.resolve() : Promise.reject(new Error(message))
    },
  }
}

function LoanApplyPage() {
  const { message } = App.useApp()
  const [form] = Form.useForm<FormValues>()
  const [products, setProducts] = useState<LoanProductResponse[]>([])
  const [saving, setSaving] = useState(false)
  const [appliedId, setAppliedId] = useState<number | null>(null)

  const productId = Form.useWatch('productId', form)
  const product = products.find((item) => item.productId === productId)

  // 판매중 상품만
  useEffect(() => {
    getProducts('ACTIVE')
      .then(setProducts)
      .catch((error: unknown) => message.error(toErrorMessage(error)))
  }, [message])

  const handleFinish = async (values: FormValues) => {
    setSaving(true)
    try {
      const applicationId = await applyLoan({ ...values, loanPurpose: values.loanPurpose.trim() })
      form.resetFields()
      setAppliedId(applicationId)
      message.success('대출 신청을 접수했습니다.')
    } catch (error) {
      if (applyFieldErrors(form, error)) {
        return
      }
      const field = error instanceof ApiError ? ERROR_FIELDS[error.code] : undefined
      if (field) {
        form.setFields([{ name: field, errors: [toErrorMessage(error)] }])
        return
      }
      message.error(toErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="screen">
      {appliedId !== null && (
        <Card size="small">
          <Typography.Text type="success" strong>
            <CheckCircleFilled /> 신청번호 {appliedId} 접수 완료
          </Typography.Text>
          <Typography.Text type="secondary"> — 신청 심사 [3200] 화면에서 심사를 진행할 수 있습니다.</Typography.Text>
        </Card>
      )}

      <Card size="small" title="대출 신청">
        <Form
          form={form}
          layout="vertical"
          className="form-narrow"
          onFinish={(values: FormValues) => void handleFinish(values)}
        >
          <Form.Item label="고객" name="customerId" rules={[{ required: true, message: '고객을 선택해 주세요.' }]}>
            <CustomerSelect />
          </Form.Item>

          <Form.Item label="대출상품" name="productId" rules={[{ required: true, message: '대출상품을 선택해 주세요.' }]}>
            <Select<number>
              placeholder="판매중인 상품"
              options={products.map((item) => ({
                value: item.productId as number,
                label: `${item.productName ?? ''} (${item.productCode ?? ''}) · ${formatRate(item.interestRate)}`,
              }))}
            />
          </Form.Item>

          {product && (
            <Descriptions
              className="product-summary"
              size="small"
              bordered
              column={2}
              items={[
                { key: 'rate', label: '금리(연)', children: formatRate(product.interestRate) },
                { key: 'method', label: '상환방식', children: product.repaymentMethodName },
                {
                  key: 'amount',
                  label: '대출금액',
                  children: `${formatWon(product.minAmount)} ~ ${formatWon(product.maxAmount)}`,
                  span: 2,
                },
                {
                  key: 'term',
                  label: '대출기간',
                  children: `${product.minTermMonths ?? '-'} ~ ${product.maxTermMonths ?? '-'}개월`,
                  span: 2,
                },
              ]}
            />
          )}

          <Form.Item
            label="신청금액"
            name="requestedAmount"
            dependencies={['productId']}
            rules={[
              { required: true, message: '신청금액을 입력해 주세요.' },
              { type: 'number', min: 1, message: '신청금액은 0보다 커야 합니다.' },
              withinRange(product?.minAmount, product?.maxAmount, '신청금액이 상품의 대출금액 범위를 벗어났습니다.'),
            ]}
          >
            <AmountInput />
          </Form.Item>

          <Form.Item
            label="대출기간"
            name="termMonths"
            dependencies={['productId']}
            rules={[
              { required: true, message: '대출기간을 입력해 주세요.' },
              withinRange(product?.minTermMonths, product?.maxTermMonths, '대출기간이 상품의 허용 범위를 벗어났습니다.'),
            ]}
          >
            <InputNumber<number> className="number-input" min={1} max={MAX_TERM_MONTHS} precision={0} suffix="개월" />
          </Form.Item>

          <Form.Item label="연소득" name="annualIncome" rules={[{ required: true, message: '연소득을 입력해 주세요.' }]}>
            <AmountInput />
          </Form.Item>

          <Form.Item
            label="자금용도"
            name="loanPurpose"
            rules={[{ required: true, whitespace: true, message: '자금용도를 입력해 주세요.' }]}
          >
            <Input.TextArea rows={2} maxLength={200} showCount />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" icon={<SendOutlined />} loading={saving}>
              신청 접수
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}

export default LoanApplyPage