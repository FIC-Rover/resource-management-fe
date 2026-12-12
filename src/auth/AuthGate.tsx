import type { ReactNode } from 'react'
import { useSyncExternalStore } from 'react'
import { canView, keycloak, login, logout } from './keycloak'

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
  if (!keycloak.authenticated) return <main className="auth-screen">
    <h1>FIC Workspace</h1>
    <p>Đăng nhập để truy cập không gian quản lý nguồn lực.</p>
    <button className="button primary" onClick={() => void login()}>Đăng nhập</button>
  </main>
  if (!canView()) return <main className="auth-screen">
    <h1>Chưa có quyền truy cập</h1>
    <p>Vui lòng liên hệ quản trị viên để được cấp quyền.</p>
    <button className="button" onClick={() => void logout()}>Đăng xuất</button>
  </main>
  // Remount when refreshed permissions change, clearing stale data and editors.
  return <div key={JSON.stringify(keycloak.tokenParsed?.roles)}>{children}</div>
}
