import { App, Button, Card, DatePicker, Descriptions, Form, Space, Tag, Typography } from 'antd'
import { CalendarOutlined, ReloadOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import type { Dayjs } from 'dayjs'
import { changeBusinessDate } from '../../api/businessDate'
import { ApiError } from '../../api/client'
import { refreshBusinessDate, setBusinessDate, useBusinessDate } from '../../stores/businessDate'
import { toErrorMessage } from '../../utils/error'
import { formatDateTime } from '../../utils/format'

type FormValues = {
  businessDate?: Dayjs
}

const DISPLAY_FORMAT = 'YYYY-MM-DD (ddd)'
const DATE_FORMAT = 'YYYY-MM-DD'

/** 다음 평일 (토·일 건너뛰기, 공휴일은 반영하지 않음) */
function nextWeekday(base: Dayjs): Dayjs {
  let next = base.add(1, 'day')
  while (next.day() === 0 || next.day() === 6) {
    next = next.add(1, 'day')
  }
  return next
}

function BusinessDatePage() {
  const { message, modal } = App.useApp()
  const businessDate = useBusinessDate()
  const [form] = Form.useForm<FormValues>()

  // 서버 값('2027-05-07')을 그대로 비교 기준으로 사용 (날짜 객체끼리 비교하지 않음)
  const currentText = businessDate?.businessDate ?? null
  const current = currentText ? dayjs(currentText) : null

  const handleRefresh = () => {
    refreshBusinessDate().catch((error: unknown) => message.error(toErrorMessage(error)))
  }

  const handleChange = async () => {
    let values: FormValues
    try {
      values = await form.validateFields()
    } catch {
      return
    }
    const target = values.businessDate
    if (!target || !current) {
      return
    }

    modal.confirm({
      title: '영업일 변경',
      content: (
        <>
          <p>
            {current.format(DISPLAY_FORMAT)} → <strong>{target.format(DISPLAY_FORMAT)}</strong>
          </p>
          <p>
            영업일은 앞으로만 바꿀 수 있고 되돌릴 수 없습니다. 연체이자는 바뀐 영업일로 바로 계산되고, 계좌의
            연체 상태는 연체 배치 [9200]를 실행하면 반영됩니다.
          </p>
        </>
      ),
      okText: '변경',
      okButtonProps: { danger: true },
      cancelText: '취소',
      onOk: async () => {
        try {
          const updated = await changeBusinessDate(target.format(DATE_FORMAT))
          setBusinessDate(updated) // 헤더 등 모든 화면에 바로 반영
          form.resetFields()
          message.success(`영업일을 ${target.format(DISPLAY_FORMAT)}로 변경했습니다.`)
        } catch (error) {
          if (error instanceof ApiError && error.code === 'BUSINESS_DATE_CHANGED') {
            // 다른 직원이 먼저 바꿈 → 최신 영업일로
            message.warning(error.message)
            handleRefresh()
            return
          }
          if (error instanceof ApiError && error.code === 'INVALID_BUSINESS_DATE') {
            form.setFields([{ name: 'businessDate', errors: [error.message] }])
            return
          }
          message.error(toErrorMessage(error))
        }
      },
    })
  }

  return (
    <div className="screen">
      <Card
        size="small"
        title="현재 영업일"
        extra={
          <Button size="small" icon={<ReloadOutlined />} onClick={handleRefresh}>
            새로고침
          </Button>
        }
      >
        <Descriptions
          size="small"
          bordered
          column={3}
          items={[
            {
              key: 'date',
              label: '영업일',
              children: (
                <Space>
                  <span className="business-date-big">{current ? current.format(DISPLAY_FORMAT) : '-'}</span>
                  {businessDate?.weekend && <Tag color="orange">주말</Tag>}
                </Space>
              ),
            },
            { key: 'updatedAt', label: '변경일시', children: formatDateTime(businessDate?.updatedAt) ?? '-' },
            { key: 'updatedBy', label: '변경자', children: businessDate?.updatedBy ?? '-' },
          ]}
        />
      </Card>

      <Card size="small" title="영업일 변경">
        <Form form={form} layout="inline">
          <Form.Item
            label="변경할 영업일"
            name="businessDate"
            rules={[{ required: true, message: '날짜를 선택해 주세요.' }]}
          >
            <DatePicker
              format={DISPLAY_FORMAT}
              // 'YYYY-MM-DD' 문자열은 글자 순서 = 날짜 순서 → 현재 영업일과 그 이전은 선택 불가
              disabledDate={(date) => !currentText || date.format(DATE_FORMAT) <= currentText}
            />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button
                disabled={!current}
                onClick={() => current && form.setFieldValue('businessDate', current.add(1, 'day'))}
              >
                다음 날
              </Button>
              <Button
                disabled={!current}
                onClick={() => current && form.setFieldValue('businessDate', nextWeekday(current))}
              >
                다음 평일
              </Button>
            </Space>
          </Form.Item>
          <Form.Item>
            <Button type="primary" danger icon={<CalendarOutlined />} onClick={() => void handleChange()}>
              영업일 변경
            </Button>
          </Form.Item>
        </Form>
        <Typography.Paragraph type="secondary" className="hint">
          현재 영업일과 그 이전 날짜는 선택할 수 없습니다. 공휴일은 반영하지 않고 주말만 구분합니다.
        </Typography.Paragraph>
      </Card>
    </div>
  )
}

export default BusinessDatePage