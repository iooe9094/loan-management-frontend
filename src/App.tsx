import { Layout, Menu } from 'antd'
import type { MenuProps } from 'antd'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router'
import { ALL_SCREENS, MENU_GROUPS } from './menu'
import ScreenPlaceholder from './pages/ScreenPlaceholder'

const { Header, Sider, Content } = Layout

const MENU_ITEMS: MenuProps['items'] = MENU_GROUPS.map((group) => ({
  key: group.key,
  label: group.title,
  children: group.screens.map((screen) => ({
    key: screen.path,
    label: `[${screen.code}] ${screen.title}`,
  })),
}))

const OPEN_KEYS = MENU_GROUPS.map((group) => group.key)

function App() {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <Layout className="app-root">
      <Header className="app-header">
        <span className="app-title">여신관리시스템</span>
      </Header>
      <Layout>
        <Sider width={240} theme="light" className="app-sider">
          <Menu
            mode="inline"
            items={MENU_ITEMS}
            defaultOpenKeys={OPEN_KEYS}
            selectedKeys={[location.pathname]}
            onClick={({ key }) => navigate(key)}
          />
        </Sider>
        <Content className="app-content">
          <Routes>
            <Route path="/" element={<Navigate to={ALL_SCREENS[0].path} replace />} />
            {ALL_SCREENS.map((screen) => (
              <Route
                key={screen.code}
                path={screen.path}
                element={<ScreenPlaceholder screen={screen} />}
              />
            ))}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  )
}

export default App