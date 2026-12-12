import { canManage, keycloak, logout } from './auth/keycloak'
import { useEffect, useState } from 'react'
import { Icon } from './components/Icon'
import type { IconName } from './components/Icon'
import { ErrorNotice, Loading } from './components/ui'
import { DirectoryPage } from './features/DirectoryPage'
import { OverviewPage } from './features/OverviewPage'
import { UsersPage } from './features/UsersPage'
import { ApiKeysPage } from './features/ApiKeysPage'
import { useResource } from './hooks/useResource'
import { loadWorkspace } from './lib/api'
import type { View } from './types'

const navigation: {
  id: View
  label: string
  icon: IconName
}[] = [
  { id: 'overview', label: 'Tổng quan', icon: 'grid' },
  { id: 'users', label: 'Nhân sự', icon: 'users' },
  { id: 'departments', label: 'Phòng ban', icon: 'building' },
  { id: 'projects', label: 'Dự án', icon: 'folder' },
  { id: 'api-keys', label: 'API Key', icon: 'key' },
]

function currentView(): View {
  return navigation.find((item) => item.id === window.location.hash.slice(1))?.id || 'overview'
}
export default function App() {
  const [view, setView] = useState<View>(currentView)
  const { data, loading, error, refresh } = useResource(loadWorkspace)
  const [toast, setToast] = useState('')
  useEffect(() => {
    const onHashChange = () => {
      setView(currentView())
      window.scrollTo({ top: 0 })
      document.getElementById('main-content')?.focus({ preventScroll: true })
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])
  useEffect(() => {
    document.title = `${navigation.find((item) => item.id === view)?.label} · FIC Workspace`
  }, [view])
  useEffect(() => {
    if (!toast)
      return
    const timer = window.setTimeout(() => setToast(''), 4500)
    return () => window.clearTimeout(timer)
  }, [toast])
  function navigate(next: View) {
    window.location.hash = next
  }

  function changed(message: string) {
    setToast(message)
    refresh()
  }
  const current = navigation.find((item) => item.id === view)!
  return <div className="app-shell">
    <a
      className="skip-link"
      href="#main-content"
      onClick={(event) => { event.preventDefault(); document.getElementById('main-content')?.focus() }}
    >Đi đến nội dung</a>
    <aside className="sidebar">
      <a
        className="brand"
        href="#overview"
        aria-label="FIC Workspace"
      >
        <span className="brand-mark">
          <Icon name="leaf" size={25} />
        </span>
        <span>
          fic
          <span className="brand-period">.</span>
          <small>WORKSPACE</small>
        </span>
      </a>
      <div className="workspace-switch">
        <span className="workspace-avatar">F</span>
        <span>
          <strong>FIC Workspace</strong>
          <small>Quản lý nguồn lực</small>
        </span>
        <span className="workspace-dot" />
      </div>
      <span className="nav-caption">KHÔNG GIAN QUẢN LÝ</span>
      <nav aria-label="Điều hướng chính">{navigation.map((item) => <a
        key={item.id}
        className={`nav-item ${view === item.id ? 'active' : ''}`}
        href={`#${item.id}`}
        aria-label={item.label}
        aria-current={view === item.id ? 'page' : undefined}
      >
        <Icon name={item.icon} />
        <span>{item.label}</span>
        {item.id === 'users' && data && <span className="nav-count">{data.users.length}</span>}
        {view === item.id && <span className="nav-active-dot" />}
      </a>)}</nav>
      <div className="sidebar-bottom">
        <div className="sidebar-note">
          <span className="note-leaf">
            <Icon name="leaf" size={25} />
          </span>
          <strong>Cùng nhau, tốt hơn.</strong>
          <p>
            Kết nối nguồn lực.
            <br />
            Nuôi dưỡng tiềm năng.
          </p>
          <span className="note-line" />
        </div>
        <div className="sidebar-footer">
          <span className="footer-logo">FIC</span>
          <span>
            Resource Management
            <small>Không gian của đội ngũ</small>
          </span>
        </div>
      </div>
    </aside>
    <div className="main-shell">
      <header className="topbar">
        <div className="breadcrumbs">
          <span>Workspace</span>
          <Icon name="chevron" size={13} />
          <strong>{current.label}</strong>
        </div>
        <div className="topbar-right">
          <span className="today">{new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}</span>
          <span className="topbar-divider" />
          <span>{keycloak.tokenParsed?.preferred_username} · {canManage() ? 'Admin' : 'Viewer'}</span>
          <button className="text-button" onClick={() => void logout()}>Đăng xuất</button>
          <span className="workspace-avatar small-avatar" aria-label="FIC Workspace">F</span>
        </div>
      </header>
      <main
        id="main-content"
        className="main-content"
        tabIndex={-1}
      >
        <div className="content-meta">
          <span><span className="dot" />{`WORKSPACE / ${current.label.toLocaleUpperCase('vi-VN')}`}</span>
          {view !== 'api-keys' && <button
            className="text-button refresh-button"
            disabled={loading}
            onClick={refresh}
          >
            <Icon
              name="refresh"
              size={15}
              className={loading ? 'rotating' : ''}
            />
            {loading ? 'Đang cập nhật' : 'Làm mới'}
          </button>}
        </div>
        {view === 'api-keys' ? <ApiKeysPage onChange={setToast} /> : error ? <section className="panel connection-error">
          <ErrorNotice message={error} retry={refresh} />
          <p>Kiểm tra kết nối rồi tải lại để tiếp tục quản lý nguồn lực.</p>
        </section> : !data ? <Loading /> : <div aria-busy={loading}>
          {view === 'overview' && <OverviewPage {...data} navigate={navigate} />}
          {view === 'users' && <UsersPage {...data} onChange={changed} />}
          {(view === 'departments' || view === 'projects') && <DirectoryPage
            key={view}
            kind={view}
            items={data[view]}
            users={data.users}
            departments={data.departments}
            onChange={changed}
          />}
        </div>}
      </main>
      <footer className="main-footer">
        <span>{`© ${new Date().getFullYear()} FIC Workspace`}</span>
        <span>
          Designed for better teamwork
          <Icon name="leaf" size={13} />
        </span>
      </footer>
    </div>
    {toast && <div className="toast" role="status">
      <span className="toast-check">
        <Icon name="check" size={17} />
      </span>
      {toast}
      <button
        className="icon-button"
        aria-label="Đóng thông báo"
        onClick={() => setToast('')}
      >
        <Icon name="close" size={16} />
      </button>
    </div>}
  </div>
}
