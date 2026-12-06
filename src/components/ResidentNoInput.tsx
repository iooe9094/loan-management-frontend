import { useState } from 'react'
import { Input } from 'antd'
import { EyeInvisibleOutlined, EyeOutlined } from '@ant-design/icons'
import { formatResidentNo } from '../utils/residentNo'

type Props = {
  /** Form.Item이 자동으로 넣어 주는 값 */
  value?: string
  onChange?: (value: string) => void
}

/**
 * 실명번호 입력칸
 * - 기본은 ●●●로 가림, 눈 아이콘으로 잠깐 확인
 * - 비밀번호 칸이 아니라서 브라우저가 "비밀번호 저장"을 제안하지 않음
 */
function ResidentNoInput({ value, onChange }: Props) {
  const [visible, setVisible] = useState(false)
  const Icon = visible ? EyeOutlined : EyeInvisibleOutlined

  return (
    <Input
      value={value}
      onChange={(event) => onChange?.(formatResidentNo(event.target.value))}
      maxLength={14}
      inputMode="numeric"
      autoComplete="off"
      placeholder="숫자 13자리"
      className={visible ? 'numeric' : 'numeric masked-text'}
      suffix={
        <Icon
          className="input-icon-button"
          aria-label={visible ? '실명번호 가리기' : '실명번호 보기'}
          onClick={() => setVisible(!visible)}
        />
      }
    />
  )
}

export default ResidentNoInput