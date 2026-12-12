import { canManage } from '../auth/keycloak'
import { useCallback, useState } from 'react'
import { Icon } from '../components/Icon'
import { Avatar, DeleteDialog, Editor, EmptyState, ErrorNotice, Loading, Modal, Pagination, SearchField } from '../components/ui'
import { matches, PAGE_SIZE } from '../lib/list'
import { useResource } from '../hooks/useResource'
import { api } from '../lib/api'
import type { Department, User } from '../types'

interface Props {
  users: User[]
  departments: Department[]
  onChange: (message: string) => void
}

export function UsersPage({ users, departments, onChange }: Props) {
  const [query, setQuery] = useState('')
  const [department, setDepartment] = useState('')
  const [page, setPage] = useState(0)
  const [editing, setEditing] = useState<User | 'new' | null>(null)
  const [deleting, setDeleting] = useState<User | null>(null)
  const [viewing, setViewing] = useState<User | null>(null)
  const departmentName = (id: number) => departments.find((item) => item.id === id)?.name || 'Chưa xác định'
  const filtered = users.filter((user) =>
    (!department || user.departmentId === Number(department)) &&
    matches(query, user.fullName, user.email, departmentName(user.departmentId)),
  )
  const currentPage = Math.min(page, Math.max(0, Math.ceil(filtered.length / PAGE_SIZE) - 1))
  const existing = editing && editing !== 'new' ? editing : null
  return <>
    <div className="page-heading">
      <div>
        <span className="eyebrow">ĐỘI NGŨ CỦA BẠN</span>
        <h1>
          Nhân sự
          <span className="count-badge">{users.length}</span>
        </h1>
        <p>Mỗi thành viên, đúng phòng ban. Cùng nhau làm nên kết quả.</p>
      </div>
      {canManage() && <button
        className="button primary"
        onClick={() => setEditing('new')}
        disabled={!departments.length}
      >
        <Icon name="plus" size={18} />
        Thêm nhân sự
      </button>}
    </div>
    {!departments.length && <div className="info-notice">
      <Icon name="building" />
      Tạo phòng ban trước để thêm nhân sự vào đội ngũ.
    </div>}
    <section className="panel">
      <div className="toolbar">
        <SearchField
          value={query}
          onChange={(value) => { setQuery(value); setPage(0) }}
          placeholder="Tìm theo tên, email hoặc phòng ban…"
        />
        <label className="filter">
          <span className="sr-only">Lọc phòng ban</span>
          <Icon name="building" size={17} />
          <select value={department} onChange={(event) => { setDepartment(event.target.value); setPage(0) }}>
            <option value="">Tất cả phòng ban</option>
            {departments.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
      </div>
      {filtered.length ? <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Thành viên</th>
              <th>Phòng ban</th>
              <th>Mã nhân sự</th>
              <th className="align-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>{filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE).map((user) => <tr key={user.id}>
            <td>
              <button className="person-button" onClick={() => setViewing(user)}>
                <Avatar name={user.fullName} id={user.id} />
                <span>
                  <strong>{user.fullName}</strong>
                  <small>{user.email}</small>
                </span>
              </button>
            </td>
            <td>
              <span className="tag">
                <span className="dot" />
                {departmentName(user.departmentId)}
              </span>
            </td>
            <td className="muted mono">
              NS-
              {String(user.id).padStart(3, '0')}
            </td>
            <td>
              {canManage() && <div className="row-actions">
                <button
                  className="icon-button"
                  title="Chỉnh sửa"
                  aria-label={`Sửa ${user.fullName}`}
                  onClick={() => setEditing(user)}
                >
                  <Icon name="edit" size={17} />
                </button>
                <button
                  className="icon-button danger-text"
                  title="Xóa nhân sự"
                  aria-label={`Xóa ${user.fullName}`}
                  onClick={() => setDeleting(user)}
                >
                  <Icon name="trash" size={17} />
                </button>
              </div>}
            </td>
          </tr>)}</tbody>
        </table>
      </div> : <EmptyState
        icon="users"
        title={users.length ? 'Chưa tìm thấy thành viên' : 'Chào đón thành viên đầu tiên'}
        description={users.length ? 'Thử một từ khóa khác hoặc thay đổi bộ lọc.' : 'Thêm nhân sự và kết nối họ với các dự án của đội ngũ.'}
      />}
      <Pagination
        page={currentPage}
        total={filtered.length}
        onChange={setPage}
      />
    </section>
    {canManage() && editing && <Editor
      title={existing ? 'Chỉnh sửa nhân sự' : 'Thêm nhân sự'}
      description="Thông tin rõ ràng để phối hợp dễ dàng hơn."
      onClose={() => setEditing(null)}
      submitLabel={existing ? 'Lưu thay đổi' : 'Thêm nhân sự'}
      onSave={async (data) => {
        await api.users.save({
          fullName: String(data.get('fullName')).trim(),
          email: String(data.get('email')).trim(),
          ...(!existing ? { departmentId: Number(data.get('departmentId')) } : {}),
        }, existing?.id)
        setEditing(null)
        onChange(existing ? 'Đã cập nhật thông tin nhân sự.' : 'Đã thêm nhân sự mới.')
      }}
    >
      <label>
        Họ và tên
        <span className="required">*</span>
        <input
          name="fullName"
          defaultValue={existing?.fullName}
          placeholder="VD: Nguyễn Minh Anh"
          required
          maxLength={150}
          autoComplete="name"
          autoFocus
        />
      </label>
      <label>
        Email
        <span className="required">*</span>
        <input
          name="email"
          type="email"
          defaultValue={existing?.email}
          placeholder="ten@congty.vn"
          required
          maxLength={254}
          autoComplete="email"
        />
      </label>
      <label>
        Phòng ban
        <span className="required">*</span>
        <select
          name="departmentId"
          required
          defaultValue={existing?.departmentId || ''}
          disabled={!!existing}
        >
          <option value="" disabled>Chọn phòng ban</option>
          {departments.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <small>Phòng ban được gắn cố định khi tạo nhân sự.</small>
      </label>
    </Editor>}
    {canManage() && deleting && <DeleteDialog
      name={deleting.fullName}
      description="Nhân sự sẽ được gỡ khỏi tất cả dự án đang tham gia."
      onClose={() => setDeleting(null)}
      onDelete={async () => { await api.users.remove(deleting.id); setDeleting(null); onChange('Đã xóa nhân sự.') }}
    />}
    {viewing && <UserDetail
      user={viewing}
      department={departmentName(viewing.departmentId)}
      onClose={() => setViewing(null)}
    />}
  </>
}

function UserDetail({ user, department, onClose }: {
  user: User
  department: string
  onClose: () => void
}) {
  const load = useCallback((signal: AbortSignal) => api.users.projects(user.id, signal), [user.id])
  const { data, loading, error, refresh } = useResource(load)
  return <Modal title="Hồ sơ nhân sự" onClose={onClose}>
    <div className="profile">
      <Avatar name={user.fullName} id={user.id} />
      <h3>{user.fullName}</h3>
      <span className="tag">{department}</span>
      <a href={`mailto:${user.email}`}>
        <Icon name="mail" size={16} />
        {user.email}
      </a>
    </div>
    <div className="section-title">
      <h3>Dự án tham gia</h3>
      {data && <span className="count-badge">{data.length}</span>}
    </div>
    {error ? <ErrorNotice message={error} retry={refresh} /> : loading ? <Loading /> : data?.length ? <div className="detail-list">{data.map((project) => <div key={project.id}>
      <span className="tile-icon">
        <Icon name="folder" />
      </span>
      <strong>{project.name}</strong>
      <span className="muted mono">
        #
        {project.id}
      </span>
    </div>)}</div> : <EmptyState
      icon="folder"
      title="Chưa tham gia dự án"
      description="Bạn có thể thêm nhân sự này từ màn hình Dự án."
    />}
  </Modal>
}
