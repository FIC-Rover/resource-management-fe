import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { initializeAuth } from './auth/keycloak'
import { AuthGate } from './auth/AuthGate'

const root = createRoot(document.getElementById('root')!)
root.render(<main className="auth-screen" role="status">Đang kiểm tra phiên đăng nhập…</main>)
initializeAuth().then(() => {
  root.render(<StrictMode><AuthGate><App /></AuthGate></StrictMode>)
}).catch(() => {
  root.render(<main className="auth-screen" role="alert">
    <h1>Không kết nối được dịch vụ đăng nhập</h1>
    <p>Vui lòng thử lại sau.</p>
    <button className="button primary" onClick={() => window.location.reload()}>Thử lại</button>
  </main>)
})
