import Keycloak from 'keycloak-js'

export const keycloak = new Keycloak({
  url: import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8081',
  realm: import.meta.env.VITE_KEYCLOAK_REALM || 'fic',
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID || 'resource-web',
})

const redirectUri = window.location.origin + '/'
export const login = () => keycloak.login({ redirectUri })
export const logout = () => keycloak.logout({ redirectUri })
export const canManage = () => (keycloak.tokenParsed?.roles as string[] | undefined)?.includes('admin') ?? false
export const canView = () => canManage() || ((keycloak.tokenParsed?.roles as string[] | undefined)?.includes('viewer') ?? false)

export async function accessToken() {
  try {
    await keycloak.updateToken(30)
    if (!keycloak.token) throw new Error('Missing access token')
    return keycloak.token
  } catch {
    keycloak.clearToken()
    void login()
    throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')
  }
}

// Initialize once, before React mounts (including StrictMode).
export const initializeAuth = () => keycloak.init({
  onLoad: 'check-sso',
  pkceMethod: 'S256',
  checkLoginIframe: false,
  responseMode: 'query',
  redirectUri,
})
