import { useState } from 'react'
import { Icon } from '../components/Icon'
import { ErrorNotice } from '../components/ui'
import { login } from './keycloak'

export function LoginPage() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function signIn() {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await login()
    } catch {
      setError('Chưa mở được trang đăng nhập. Vui lòng thử lại.')
      setBusy(false)
    }
  }

  return <main className="login-page">
    <section className="login-story" aria-label="FIC Workspace">
      <a className="login-brand" href="/" aria-label="FIC Workspace">
        <span className="brand-mark"><Icon name="leaf" size={26} /></span>
        <span>fic<span className="brand-period">.</span></span>
      </a>
      <div className="login-story-content">
        <span className="eyebrow">KHÔNG GIAN CỦA ĐỘI NGŨ</span>
        <h1>Kết nối nguồn lực.<br />Cùng tạo giá trị.</h1>
        <p>Một nơi cho đội ngũ, dự án và những công cụ giúp bạn làm việc tốt hơn mỗi ngày.</p>
        <div className="login-features">
          <span><Icon name="users" size={18} />Kết nối đội ngũ</span>
          <span><Icon name="folder" size={18} />Phối hợp dự án</span>
          <span><Icon name="key" size={18} />Quản lý API key</span>
        </div>
      </div>
      <span className="login-caption"><Icon name="leaf" size={16} />Cùng nhau, tốt hơn.</span>
    </section>
    <section className="login-form-panel" aria-labelledby="login-title">
      <div className="login-card">
        <span className="login-welcome-icon"><Icon name="leaf" size={28} /></span>
        <span className="eyebrow">CHÀO MỪNG TRỞ LẠI</span>
        <h2 id="login-title">Đăng nhập Workspace</h2>
        <p>Đăng nhập để truy cập không gian làm việc và quản lý API key của bạn.</p>
        <button className="button primary login-submit" disabled={busy} onClick={() => void signIn()}>
          {busy ? <span className="spinner" /> : <Icon name="arrow" size={20} />}
          {busy ? 'Đang chuyển đến đăng nhập…' : 'Đăng nhập'}
        </button>
        {error && <ErrorNotice message={error} />}
        <div className="login-help"><Icon name="users" size={18} /><p>Cần quyền xem workspace hoặc quyền quản trị? Liên hệ quản trị viên của đội ngũ.</p></div>
      </div>
      <span className="login-copyright">FIC Workspace · Không gian của đội ngũ</span>
    </section>
  </main>
}
