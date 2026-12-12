import { canManage } from '../auth/keycloak'
import { useState } from 'react'
import { Icon } from '../components/Icon'
import { Avatar, DeleteDialog, Editor, EmptyState, Pagination, SearchField } from '../components/ui'
import { matches, PAGE_SIZE } from '../lib/list'
import { api } from '../lib/api'
import type { Department, Project, User } from '../types'
import { ProjectMembers } from './ProjectMembers'

interface Props {
  kind: 'departments' | 'projects'
  items: Department[] | Project[]
  users: User[]
  departments: Department[]
  onChange: (message: string) => void
}

export function DirectoryPage({ kind, items, users, departments, onChange }: Props) {
  const isDepartment = kind === 'departments'
  const label = isDepartment ? 'phòng ban' : 'dự án'
  const title = isDepartment ? 'Phòng ban' : 'Dự án'
  const icon = isDepartment ? 'building' : 'folder'
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const [editing, setEditing] = useState<Department | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Department | null>(null)
  const [selected, setSelected] = useState<Project | null>(null)
  const existing = editing && editing !== 'new' ? editing : null
  const filtered = items.filter((item) => matches(query, item.name))
  const currentPage = Math.min(page, Math.max(0, Math.ceil(filtered.length / PAGE_SIZE) - 1))
  return <>
    <div className="page-heading">
      <div>
        <span className="eyebrow">{isDepartment ? 'CẤU TRÚC TỔ CHỨC' : 'CÙNG NHAU TIẾN LÊN'}</span>
        <h1>
          {title}
          <span className="count-badge">{items.length}</span>
        </h1>
        <p>{isDepartment ? 'Một tổ chức gọn gàng. Một đội ngũ gắn kết.' : 'Kết nối con người, xây dựng những điều ý nghĩa.'}</p>
      </div>
      {canManage() && <button className="button primary" onClick={() => setEditing('new')}>
        <Icon name="plus" size={18} />
        {`Thêm ${label}`}
      </button>}
    </div>
    <div className="directory-toolbar">
      <SearchField
        value={query}
        onChange={(value) => { setQuery(value); setPage(0) }}
        placeholder={`Tìm ${label}…`}
      />
      <span className="muted">{`${filtered.length} ${label}`}</span>
    </div>
    {filtered.length ? <div className="directory-grid">{filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE).map((item) => {
      const members = isDepartment ? users.filter((user) => user.departmentId === item.id) : []
      return <article className="directory-card" key={item.id}>
        <div className="card-top">
          <span className={`tile-icon ${isDepartment ? '' : 'gray'}`}>
            <Icon name={icon} size={23} />
          </span>
          <span className="muted mono">
            #
            {String(item.id).padStart(3, '0')}
          </span>
        </div>
        <h2>{item.name}</h2>
        <p>{isDepartment ? `${members.length} nhân sự trong phòng ban` : 'Không gian cộng tác của đội ngũ'}</p>
        {isDepartment && <div className="avatar-stack">
          {members.slice(0, 4).map((user) => <Avatar
            key={user.id}
            name={user.fullName}
            id={user.id}
          />)}
          {members.length > 4 && <span className="avatar overflow-avatar">
            +
            {members.length - 4}
          </span>}
          {!members.length && <span className="muted">Chưa có thành viên</span>}
        </div>}
        <div className="card-bottom">
          {isDepartment ? <span className="card-label">
            <span className="dot" />
            Phòng ban
          </span> : <button className="text-button" onClick={() => setSelected(item)}>
            {canManage() ? 'Quản lý thành viên' : 'Xem thành viên'}
            <Icon name="arrow" size={16} />
          </button>}
          {canManage() && <div className="row-actions">
            <button
              className="icon-button"
              aria-label={`Sửa ${item.name}`}
              title="Chỉnh sửa"
              onClick={() => setEditing(item)}
            >
              <Icon name="edit" size={17} />
            </button>
            <button
              className="icon-button danger-text"
              aria-label={`Xóa ${item.name}`}
              title={isDepartment && members.length ? 'Phòng ban vẫn còn nhân sự' : 'Xóa'}
              disabled={isDepartment && members.length > 0}
              onClick={() => setDeleting(item)}
            >
              <Icon name="trash" size={17} />
            </button>
          </div>}
        </div>
      </article>
    })}</div> : <section className="panel">
      <EmptyState
        icon={icon}
        title={query ? `Không tìm thấy ${label}` : `Tạo ${label} đầu tiên`}
        description={query ? 'Thử tìm kiếm bằng một từ khóa khác.' : `Bắt đầu bằng cách thêm ${label} cho tổ chức của bạn.`}
        action={canManage() && !query && <button className="button primary" onClick={() => setEditing('new')}>
          <Icon name="plus" size={17} />
          {`Thêm ${label}`}
        </button>}
      />
    </section>}
    <Pagination
      page={currentPage}
      total={filtered.length}
      onChange={setPage}
    />
    {isDepartment && <p className="page-note">Chỉ có thể xóa phòng ban khi không còn nhân sự trực thuộc.</p>}
    {canManage() && editing && <Editor
      title={`${existing ? 'Chỉnh sửa' : 'Thêm'} ${label}`}
      description={`Một cái tên dễ nhận diện cho ${label} của bạn.`}
      onClose={() => setEditing(null)}
      submitLabel={existing ? 'Lưu thay đổi' : `Thêm ${label}`}
      onSave={async (data) => {
        await api[kind].save({ name: String(data.get('name')).trim() }, existing?.id)
        setEditing(null)
        onChange(`Đã ${existing ? 'cập nhật' : 'thêm'} ${label}.`)
      }}
    >
      <label>
        {`Tên ${label}`}
        <span className="required">*</span>
        <input
          name="name"
          required
          maxLength={100}
          defaultValue={existing?.name}
          placeholder={isDepartment ? 'VD: Phát triển sản phẩm' : 'VD: Nền tảng khách hàng'}
          autoFocus
        />
        <small>Tối đa 100 ký tự.</small>
      </label>
    </Editor>}
    {canManage() && deleting && <DeleteDialog
      name={deleting.name}
      description={isDepartment ? 'Phòng ban này sẽ bị xóa khỏi tổ chức.' : 'Dự án và các liên kết thành viên sẽ bị xóa. Thông tin nhân sự vẫn được giữ lại.'}
      onClose={() => setDeleting(null)}
      onDelete={async () => { await api[kind].remove(deleting.id); setDeleting(null); onChange(`Đã xóa ${label}.`) }}
    />}
    {selected && <ProjectMembers
      project={selected}
      users={users}
      departments={departments}
      onClose={() => setSelected(null)}
      onChange={onChange}
    />}
  </>
}
