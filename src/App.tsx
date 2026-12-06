import { useAuth } from './auth/useAuth'
import MainLayout from './layout/MainLayout'
import LoginPage from './pages/LoginPage'

function App() {
  const { staff } = useAuth()

  // 로그인 전에는 어떤 주소로 들어와도 로그인 화면 → 로그인하면 원래 주소의 화면이 열림
  return staff ? <MainLayout /> : <LoginPage />
}

export default App