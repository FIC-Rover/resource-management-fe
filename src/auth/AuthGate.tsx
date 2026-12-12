import type { ReactNode } from 'react'
import { useSyncExternalStore } from 'react'
import { canView, keycloak, logout } from './keycloak'
import { LoginPage } from './LoginPage'

const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())
keycloak.onAuthLogout = notify
keycloak.onAuthRefreshSuccess = notify
keycloak.onTokenExpired = () => {
  void keycloak.updateToken(30).catch(() => keycloak.clearToken())
}
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function AuthGate({ children }: { children: ReactNode }) {
  useSyncExternalStore(subscribe, () => keycloak.token)
  if (!keycloak.authenticated) return <LoginPage />
  if (!canView()) return <main className="auth-screen">
    <h1>Chưa có quyền truy cập</h1>
    <p>Vui lòng liên hệ quản trị viên để được cấp quyền.</p>
    <button className="button" onClick={() => void logout()}>Đăng xuất</button>
  </main>
  // Clear data and editors when the account or its permissions change.
  return <div key={JSON.stringify([keycloak.tokenParsed?.sub, keycloak.tokenParsed?.roles])}>{children}</div>
}
