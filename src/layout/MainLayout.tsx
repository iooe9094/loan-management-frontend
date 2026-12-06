import { useState } from 'react'
import { App, Button, Empty, Input, Layout, Menu, Tabs } from 'antd'
import type { MenuProps, TabsProps } from 'antd'
import { useAuth } from '../auth/useAuth'
import { MENU_GROUPS, findScreen } from '../menu'
import ScreenPlaceholder from '../pages/ScreenPlaceholder'
import AppHeader from './AppHeader'
import { loadTabs, saveTabs } from './tabStorage'
import type { TabState } from './tabStorage'

const { Sider, Content } = Layout

/** 동시에 열 수 있는 화면 수 */
const MAX_TABS = 10

const MENU_ITEMS: MenuProps['items'] = MENU_GROUPS.map((group) => ({
  key: group.key,
  label: group.title,
  children: group.screens.map((screen) => ({
    key: screen.code,
    label: `[${screen.code}] ${screen.title}`,
  })),
}))

const OPEN_KEYS = MENU_GROUPS.map((group) => group.key)

function MainLayout() {
  const { staff } = useAuth()
  const { message } = App.useApp()

  // 직원 ID + 로그인 시각 → 같은 로그인 동안만 탭 복원
  const owner = `${staff?.loginId ?? ''}@${staff?.lastLoginAt ?? ''}`
  const [tabs, setTabs] = useState<TabState>(() => loadTabs(owner))
  const [screenCode, setScreenCode] = useState('')

  const updateTabs = (next: TabState) => {
    setTabs(next)
    saveTabs(owner, next)
  }

  const openScreen = (code: string) => {
    if (tabs.openCodes.includes(code)) {
      updateTabs({ ...tabs, activeCode: code })
      return
    }
    if (tabs.openCodes.length >= MAX_TABS) {
      message.warning(`화면은 최대 ${MAX_TABS}개까지 열 수 있습니다. 사용하지 않는 화면을 닫아 주세요.`)
      return
    }
    updateTabs({ openCodes: [...tabs.openCodes, code], activeCode: code })
  }

  const closeScreen = (code: string) => {
    const index = tabs.openCodes.indexOf(code)
    const openCodes = tabs.openCodes.filter((openCode) => openCode !== code)
    // 지금 보던 탭을 닫으면 오른쪽 탭 → 없으면 왼쪽 탭으로 이동
    const activeCode =
      tabs.activeCode === code ? (openCodes[index] ?? openCodes[index - 1] ?? null) : tabs.activeCode
    updateTabs({ openCodes, activeCode })
  }

  const closeAll = () => {
    updateTabs({ openCodes: [], activeCode: null })
  }

  const handleScreenCode = () => {
    const code = screenCode.trim()
    setScreenCode('')
    if (!code) {
      return
    }
    if (findScreen(code)) {
      openScreen(code)
    } else {
      message.warning(`없는 화면번호입니다: ${code}`)
    }
  }

  const tabItems: TabsProps['items'] = tabs.openCodes.flatMap((code) => {
    const screen = findScreen(code)
    if (!screen) {
      return []
    }
    return [
      {
        key: screen.code,
        label: `[${screen.code}] ${screen.title}`,
        children: <ScreenPlaceholder screen={screen} />,
      },
    ]
  })

  return (
    <Layout className="app-root">
      <AppHeader />
      <Layout>
        <Sider width={240} theme="light" className="app-sider">
          <div className="screen-search">
            <Input
              size="small"
              placeholder="화면번호 입력 후 Enter"
              maxLength={4}
              value={screenCode}
              onChange={(event) => setScreenCode(event.target.value.replace(/\D/g, ''))}
              onPressEnter={handleScreenCode}
            />
          </div>
          <Menu
            mode="inline"
            items={MENU_ITEMS}
            defaultOpenKeys={OPEN_KEYS}
            selectedKeys={tabs.activeCode ? [tabs.activeCode] : []}
            onClick={({ key }) => openScreen(key)}
          />
        </Sider>
        <Content className="app-content">
          {tabs.openCodes.length === 0 ? (
            <div className="mdi-empty">
              <Empty description="왼쪽 메뉴에서 화면을 선택하거나 화면번호를 입력하세요." />
            </div>
          ) : (
            <Tabs
              className="mdi-tabs"
              type="editable-card"
              hideAdd
              size="small"
              activeKey={tabs.activeCode ?? undefined}
              items={tabItems}
              onChange={(key) => updateTabs({ ...tabs, activeCode: key })}
              onEdit={(key, action) => {
                if (action === 'remove' && typeof key === 'string') {
                  closeScreen(key)
                }
              }}
              tabBarExtraContent={{
                right: (
                  <Button size="small" onClick={closeAll}>
                    전체 닫기
                  </Button>
                ),
              }}
            />
          )}
        </Content>
      </Layout>
    </Layout>
  )
}

export default MainLayout