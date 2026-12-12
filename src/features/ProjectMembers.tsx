import { canManage } from '../auth/keycloak'
import { useCallback, useState } from 'react'
import { Icon } from '../components/Icon'
import { Avatar, EmptyState, ErrorNotice, Loading, Modal, SearchField } from '../components/ui'
import { matches } from '../lib/list'
import { useResource } from '../hooks/useResource'
import { api, errorMessage } from '../lib/api'
import type { Department, Project, User } from '../types'

export function ProjectMembers({ project, users, departments, onClose, onChange }: {
  project: Project
  users: User[]
  departments: Department[]
  onClose: () => void
  onChange: (message: string) => void
}) {
  const loader = useCallback((signal: AbortSignal) => api.projects.members(project.id, signal), [project.id])
  const { data: members, loading, error, refresh } = useResource(loader)
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState<'members' | 'available'>('members')
  const [busy, setBusy] = useState<number | null>(null)
  const [mutationError, setMutationError] = useState('')
  const ids = new Set(members?.map((member) => member.id))
  const available = users.filter((user) => !ids.has(user.id))
  const list = (tab === 'members' ? members || [] : available).filter((user) => matches(query, user.fullName, user.email))
  const blocked = loading || busy !== null || !!error
  async function changeMember(user: User, add: boolean) {
    if (!canManage() || blocked)
      return
    setBusy(user.id)
    setMutationError('')
    try {
      await api.projects.setMember(project.id, user.id, add)
      refresh()
      onChange(add ? `Đã thêm ${user.fullName} vào dự án.` : `Đã gỡ ${user.fullName} khỏi dự án.`)
    }
    catch (error) {
      setMutationError(errorMessage(error))
    }
    finally {
      setBusy(null)
    }
  }
  return <Modal
    title={project.name}
    description="Một đội ngũ phù hợp cho mỗi dự án."
    onClose={onClose}
    busy={busy !== null}
    wide
  >
    <div
      className="member-tabs"
      role="tablist"
      aria-label="Thành viên dự án"
      onKeyDown={(event) => {
        if (!canManage()) return
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
        event.preventDefault()
        const next = event.key === 'Home' ? 'members' : event.key === 'End' ? 'available' : tab === 'members' ? 'available' : 'members'
        setTab(next)
        setQuery('')
        document.getElementById(`${next}-tab`)?.focus()
      }}
    >
      <button
        role="tab"
        id="members-tab"
        aria-controls="member-panel"
        aria-selected={tab === 'members'}
        tabIndex={tab === 'members' ? 0 : -1}
        className={tab === 'members' ? 'active' : ''}
        onClick={() => { setTab('members'); setQuery('') }}
      >
        Thành viên
        {members && <span>{members.length}</span>}
      </button>
      {canManage() && <button
        role="tab"
        id="available-tab"
        aria-controls="member-panel"
        aria-selected={tab === 'available'}
        tabIndex={tab === 'available' ? 0 : -1}
        className={tab === 'available' ? 'active' : ''}
        onClick={() => { setTab('available'); setQuery('') }}
      >
        <Icon name="plus" size={16} />
        Thêm nhân sự
      </button>}
    </div>
    <div
      role="tabpanel"
      id="member-panel"
      aria-labelledby={tab === 'members' ? 'members-tab' : 'available-tab'}
    >
      <SearchField
        value={query}
        onChange={setQuery}
        placeholder="Tìm tên hoặc email…"
      />
      {mutationError && <ErrorNotice message={mutationError} />}
      {error ? <ErrorNotice message={error} retry={refresh} /> : loading ? <Loading /> : list.length ? <div className="member-list">{list.map((user) => <div className="member-row" key={user.id}>
        <Avatar name={user.fullName} id={user.id} />
        <div className="member-info">
          <strong>{user.fullName}</strong>
          <small>{user.email}</small>
          <span>{departments.find((department) => department.id === user.departmentId)?.name}</span>
        </div>
        {canManage() && <button
          className={`button small ${tab === 'available' ? 'mint' : ''}`}
          disabled={blocked}
          onClick={() => void changeMember(user, tab === 'available')}
        >
          {busy === user.id ? <span className="spinner" /> : <Icon name={tab === 'available' ? 'plus' : 'close'} size={15} />}
          {tab === 'available' ? 'Thêm' : 'Gỡ'}
        </button>}
      </div>)}</div> : <EmptyState
        icon="users"
        title={query ? 'Không tìm thấy nhân sự' : tab === 'members' ? 'Dự án đang chờ đồng đội' : 'Đã thêm tất cả nhân sự'}
        description={query ? 'Thử tìm kiếm bằng tên hoặc email khác.' : tab === 'members' ? 'Chọn “Thêm nhân sự” để xây dựng đội ngũ cho dự án.' : 'Mọi nhân sự hiện có đều đã tham gia dự án này.'}
      />}
    </div>
  </Modal>
}
