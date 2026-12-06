import { useState } from 'react'
import { App, Col, Form, Input, InputNumber, Modal, Row, Select } from 'antd'
import type { FormRule } from 'antd'
import { ApiError } from '../../api/client'
import { registerProduct } from '../../api/products'
import type { RepaymentMethod } from '../../api/types'
import AmountInput from '../../components/AmountInput'
import { toErrorMessage } from '../../utils/error'
import { applyFieldErrors } from '../../utils/formErrors'
import { REPAYMENT_METHOD_OPTIONS } from './productLabels'

type FormValues = {
  productCode: string
  productName: string
  interestRate: number
  minAmount: number
  maxAmount: number
  minTermMonths: number
  maxTermMonths: number
  repaymentMethod: RepaymentMethod
}

// ===== 백엔드 LoanProductCreateRequest와 같은 규칙 (화면은 편의, 최종 검증은 서버) =====
/** 영문 대문자 + '-' + 숫자 3자리 */
const PRODUCT_CODE_PATTERN = /^[A-Z]+-\d{3}$/
/** 법정 최고금리 연 20% */
const MIN_RATE = 0.001
const MAX_RATE = 20
const MAX_TERM_MONTHS = 480

/** 서버의 범위 검증(@AssertTrue) 오류를 해당 입력칸 아래에 표시 */
const FIELD_ALIASES = {
  amountRangeValid: 'maxAmount',
  termRangeValid: 'maxTermMonths',
}

const POSITIVE_AMOUNT: FormRule = { type: 'number', min: 1, message: '금액은 0보다 커야 합니다.' }

/** 최댓값 ≥ 최솟값 검사 (서버 검사와 같은 규칙을 화면에서 먼저) */
function notLessThan(minField: keyof FormValues, message: string): FormRule {
  return ({ getFieldValue }) => ({
    validator(_, value?: number | null) {
      const min = getFieldValue(minField) as number | null | undefined
      if (value === undefined || value === null || min === undefined || min === null || value >= min) {
        return Promise.resolve()
      }
      return Promise.reject(new Error(message))
    },
  })
}

type Props = {
  onCancel: () => void
  onSaved: () => void
}

function ProductCreateModal({ onCancel, onSaved }: Props) {
  const { message } = App.useApp()
  const [form] = Form.useForm<FormValues>()
  const [saving, setSaving] = useState(false)

  const handleOk = async () => {
    let values: FormValues
    try {
      values = await form.validateFields()
    } catch {
      return
    }

    setSaving(true)
    try {
      await registerProduct({
        ...values,
        productCode: values.productCode.trim(),
        productName: values.productName.trim(),
      })
      message.success('대출상품을 등록했습니다.')
      onSaved()
    } catch (error) {
      if (applyFieldErrors(form, error, FIELD_ALIASES)) {
        return
      }
      if (error instanceof ApiError && error.code === 'DUPLICATE_PRODUCT_CODE') {
        form.setFields([{ name: 'productCode', errors: [error.message] }])
        return
      }
      message.error(toErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open
      title="대출상품 등록"
      okText="등록"
      cancelText="취소"
      width={640}
      confirmLoading={saving}
      onOk={() => void handleOk()}
      onCancel={onCancel}
    >
      <Form form={form} layout="vertical" initialValues={{ repaymentMethod: 'EQUAL_PAYMENT' }}>
        <Row gutter={12}>
          <Col span={8}>
            <Form.Item
              label="상품코드"
              name="productCode"
              normalize={(value?: string) => value?.toUpperCase()}
              rules={[
                { required: true, whitespace: true, message: '상품코드를 입력해 주세요.' },
                { pattern: PRODUCT_CODE_PATTERN, message: '영문 대문자-숫자 3자리 형식입니다. (예: CREDIT-001)' },
              ]}
            >
              <Input maxLength={30} placeholder="CREDIT-001" />
            </Form.Item>
          </Col>
          <Col span={16}>
            <Form.Item
              label="상품명"
              name="productName"
              rules={[{ required: true, whitespace: true, message: '상품명을 입력해 주세요.' }]}
            >
              <Input maxLength={100} showCount />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={12}>
          <Col span={8}>
            <Form.Item
              label="금리 (연)"
              name="interestRate"
              extra="법정 최고금리 연 20% 이하"
              rules={[
                { required: true, message: '금리를 입력해 주세요.' },
                {
                  type: 'number',
                  min: MIN_RATE,
                  max: MAX_RATE,
                  message: `금리는 0보다 크고 ${MAX_RATE}% 이하여야 합니다.`,
                },
              ]}
            >
              <InputNumber<number>
                className="number-input"
                min={0}
                max={MAX_RATE}
                step={0.1}
                precision={3}
                suffix="%"
              />
            </Form.Item>
          </Col>
          <Col span={16}>
            <Form.Item
              label="상환방식"
              name="repaymentMethod"
              rules={[{ required: true, message: '상환방식을 선택해 주세요.' }]}
            >
              <Select options={REPAYMENT_METHOD_OPTIONS} />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={12}>
          <Col span={12}>
            <Form.Item
              label="최소 금액"
              name="minAmount"
              rules={[{ required: true, message: '최소 금액을 입력해 주세요.' }, POSITIVE_AMOUNT]}
            >
              <AmountInput />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="최대 금액"
              name="maxAmount"
              dependencies={['minAmount']}
              rules={[
                { required: true, message: '최대 금액을 입력해 주세요.' },
                POSITIVE_AMOUNT,
                notLessThan('minAmount', '최대 금액은 최소 금액 이상이어야 합니다.'),
              ]}
            >
              <AmountInput />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={12}>
          <Col span={12}>
            <Form.Item
              label="최소 기간"
              name="minTermMonths"
              rules={[{ required: true, message: '최소 기간을 입력해 주세요.' }]}
            >
              <InputNumber<number>
                className="number-input"
                min={1}
                max={MAX_TERM_MONTHS}
                precision={0}
                suffix="개월"
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="최대 기간"
              name="maxTermMonths"
              dependencies={['minTermMonths']}
              rules={[
                { required: true, message: '최대 기간을 입력해 주세요.' },
                notLessThan('minTermMonths', '최대 기간은 최소 기간 이상이어야 합니다.'),
              ]}
            >
              <InputNumber<number>
                className="number-input"
                min={1}
                max={MAX_TERM_MONTHS}
                precision={0}
                suffix="개월"
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  )
}

export default ProductCreateModal