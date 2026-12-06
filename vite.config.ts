import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        // 운영 nginx의 `proxy_set_header X-Forwarded-For $remote_addr;`와 같은 역할:
        // 브라우저가 보낸 X-Forwarded-For는 버리고 실제 접속 주소로 덮어씀 → 접속기록 IP 위조 방지
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq, req) => {
            const clientIp = req.socket.remoteAddress
            if (clientIp) {
              proxyReq.setHeader('X-Forwarded-For', clientIp)
            } else {
              proxyReq.removeHeader('X-Forwarded-For')
            }
          })
        },
      },
    },
  },
  build: {
    // 첫 화면 파일(React + Ant Design 기본 부품: 로그인·메뉴·탭·폼)은 약 760KB(gzip 약 250KB)로 더 줄이기 어려움.
    // 업무 화면·표·달력·차트는 화면별 lazy 로딩으로 필요할 때 내려받으므로, 경고 기준을 측정한 크기에 맞춤.
    chunkSizeWarningLimit: 800,
  },
})