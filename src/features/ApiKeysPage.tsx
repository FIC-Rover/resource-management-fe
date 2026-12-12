import { useEffect, useState } from 'react'
import { canManage } from '../auth/keycloak'
import { Icon } from '../components/Icon'
import { DeleteDialog, Editor, EmptyState, ErrorNotice, Loading, Modal, Pagination, SearchField } from '../components/ui'
import { useResource } from '../hooks/useResource'
import { api } from '../lib/api'
import { matches, PAGE_SIZE } from '../lib/list'
import type { CreatedOmniRouteKey, OmniRouteKey } from '../types'

interface Props {
  onChange: (message: string) => void
}

const dateFormat = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' })

function expirationDate(expiration: string, customDate: FormDataEntryValue | null, editing: boolean) {
  if (expiration === 'keep' || (!editing && expiration === '24')) return undefined
  const now = Date.now()
  const date = expiration === 'custom'
    ? new Date(String(customDate))
    : new Date(now + Number(expiration) * 60 * 60 * 1000)
  if (!Number.isFinite(date.getTime()) || date.getTime() <= now)
    throw new Error('Thời gian hết hạn phải ở tương lai.')
  return date.toISOString()
}

export function ApiKeysPage({ onChange }: Props) {
  const admin = canManage()
  const { data: keys, loading, error, refresh } = useResource(admin ? api.omniRoute.allKeys : api.omniRoute.keys)
  const [editing, setEditing] = useState<OmniRouteKey | 'new' | null>(null)
  const [created, setCreated] = useState<CreatedOmniRouteKey | null>(null)
  const [deleting, setDeleting] = useState<OmniRouteKey | null>(null)
  const [page, setPage] = useState(0)
  const [query, setQuery] = useState('')
  const [owner, setOwner] = useState('')
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  const owners = [...new Map((keys || []).map((key) => [key.ownerSub, key])).values()]
  const filtered = (keys || []).filter((key) =>
    (!owner || key.ownerSub === owner) && matches(query, key.name, key.ownerName, key.ownerSub, ...key.allowedModels),
  )
  const currentPage = Math.min(page, Math.max(0, Math.ceil(filtered.length / PAGE_SIZE) - 1))

  return <>
    <div className="page-heading">
      <div>
        <span className="eyebrow">OMNIROUTE</span>
        <h1>API Key{keys && <span className="count-badge">{keys.length}</span>}</h1>
        <p>{admin ? 'Theo dõi và thu hồi API key của mọi thành viên.' : 'Quản lý API key, model và hạn dùng của bạn.'}</p>
      </div>
      {!admin && <button className="button primary" onClick={() => setEditing('new')}><Icon name="plus" size={18} />Tạo API key</button>}
    </div>
    <section className="panel">
      <div className="toolbar">
        <SearchField value={query} onChange={(value) => { setQuery(value); setPage(0) }} placeholder={admin ? 'Tìm key, model hoặc tài khoản…' : 'Tìm tên key hoặc model…'} />
        {admin && <label className="filter">
          <span className="sr-only">Lọc chủ key</span>
          <Icon name="users" size={17} />
          <select value={owner} onChange={(event) => { setOwner(event.target.value); setPage(0) }}>
            <option value="">Tất cả thành viên</option>
            {owners.map((key) => <option key={key.ownerSub} value={key.ownerSub}>{key.ownerName} ({key.ownerSub})</option>)}
          </select>
        </label>}
        <button className="button" disabled={loading} onClick={refresh}><Icon name="refresh" size={16} />Làm mới</button>
      </div>
      {error ? <ErrorNotice message={error} retry={refresh} /> : loading ? <Loading /> : <>
        {filtered.length ? <div className="table-scroll">
          <table>
            <thead><tr>
              <th>API key</th>
              {admin && <th>Chủ key</th>}
              <th>Model được phép</th>
              <th>Hết hạn</th>
              <th>Trạng thái</th>
              <th className="align-right">Thao tác</th>
            </tr></thead>
            <tbody>{filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE).map((key) => {
              const expired = new Date(key.expiresAt).getTime() <= now
              return <tr key={key.id}>
                <td><strong>{key.name}</strong></td>
                {admin && <td><div className="member-info"><strong>{key.ownerName}</strong><small>{key.ownerSub}</small></div></td>}
                <td className="omni-key-models">{key.allowedModels.join(', ')}</td>
                <td>{dateFormat.format(new Date(key.expiresAt))}</td>
                <td><span className="tag">{expired ? 'Đã hết hạn' : key.active ? 'Đang hoạt động' : 'Đã vô hiệu hóa'}</span></td>
                <td><div className="row-actions">
                  {!admin && <button
                    className="icon-button"
                    title="Sửa key"
                    aria-label={`Sửa key ${key.name}`}
                    onClick={() => setEditing(key)}
                  ><Icon name="edit" size={17} /></button>}
                  <button
                    className="icon-button danger-text"
                    title="Xóa key"
                    aria-label={`Xóa key ${key.name}${admin ? ` của ${key.ownerName}` : ''}`}
                    onClick={() => setDeleting(key)}
                  ><Icon name="trash" size={17} /></button>
                </div></td>
              </tr>
            })}</tbody>
          </table>
        </div> : <EmptyState
          icon="key"
          title={query || owner ? 'Không tìm thấy key' : 'Chưa có API key'}
          description={query || owner ? 'Thử từ khóa khác hoặc thay đổi bộ lọc.' : admin ? 'API key do các thành viên tạo sẽ xuất hiện tại đây.' : 'Tạo API key và chọn các model bạn muốn sử dụng.'}
        />}
        <Pagination page={currentPage} total={filtered.length} onChange={setPage} />
      </>}
    </section>
    {!admin && editing && <KeyEditor
      existing={editing === 'new' ? undefined : editing}
      onClose={() => setEditing(null)}
      onCreated={(key) => { setEditing(null); setCreated(key); refresh() }}
      onUpdated={() => { setEditing(null); refresh(); onChange('Đã cập nhật API key.') }}
    />}
    {created && <CreatedKey keyData={created} onClose={() => setCreated(null)} />}
    {deleting && <DeleteDialog
      name={`key ${deleting.name}`}
      description={admin ? `Key của ${deleting.ownerName} sẽ bị thu hồi trên OmniRoute.` : 'API key sẽ bị thu hồi trên OmniRoute và không thể sử dụng tiếp.'}
      onClose={() => setDeleting(null)}
      onDelete={async () => {
        if (admin) await api.omniRoute.deleteAnyKey(deleting.id)
        else await api.omniRoute.deleteKey(deleting.id)
        if (owner && keys?.filter((key) => key.ownerSub === owner).length === 1)
          setOwner('')
        setDeleting(null)
        refresh()
        onChange('Đã xóa API key.')
      }}
    />}
  </>
}

function KeyEditor({ existing, onClose, onCreated, onUpdated }: {
  existing?: OmniRouteKey
  onClose: () => void
  onCreated: (key: CreatedOmniRouteKey) => void
  onUpdated: () => void
}) {
  const { data: models, loading, error, refresh } = useResource(api.omniRoute.models)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<string[]>(existing?.allowedModels || [])
  const [expiration, setExpiration] = useState(existing ? 'keep' : '24')
  const available = (models || []).filter((model, index, list) =>
    model.available && model.fullModel?.trim() && list.findIndex((item) => item.available && item.fullModel === model.fullModel) === index,
  )
  // Keep previously allowed models visible even when they leave the catalog.
  const unavailable = (existing?.allowedModels || [])
    .filter((id) => !available.some((model) => model.fullModel === id))
    .map((id) => ({ fullModel: id, name: id, model: id, provider: '', available: false }))
  const choices = [...available, ...unavailable]
  const filtered = choices.filter((model) => matches(query, model.name, model.provider, model.fullModel))

  async function saveKey(data: FormData) {
    if (loading || error)
      throw new Error('Vui lòng tải danh sách model trước khi lưu key.')
    const allowedModels = selected.filter((id) => choices.some((model) => model.fullModel === id))
    if (!allowedModels.length)
      throw new Error('Vui lòng chọn ít nhất một model.')
    const expiresAt = expirationDate(expiration, data.get('expiresAt'), !!existing)
    const input = {
      name: String(data.get('name')).trim(),
      allowedModels,
      ...(expiresAt ? { expiresAt } : {}),
    }
    if (existing) {
      await api.omniRoute.updateKey(existing.id, input)
      onUpdated()
    } else {
      onCreated(await api.omniRoute.createKey(input))
    }
  }

  return <Editor
    title={existing ? 'Sửa API key' : 'Tạo API key'}
    description="Chọn model được phép sử dụng và hạn dùng cho key của bạn."
    onClose={onClose}
    submitLabel={existing ? 'Lưu thay đổi' : 'Tạo key'}
    onSave={saveKey}
  >
    <label>
      Tên key<span className="required">*</span>
      <input name="name" defaultValue={existing?.name} placeholder="VD: Công cụ lập trình" required autoFocus />
    </label>
    <label>
      Hạn dùng
      <select value={expiration} onChange={(event) => setExpiration(event.target.value)}>
        {existing && <option value="keep">Giữ nguyên: {dateFormat.format(new Date(existing.expiresAt))}</option>}
        <option value="24">{existing ? '24 giờ kể từ bây giờ' : '24 giờ (mặc định)'}</option>
        <option value="168">7 ngày</option>
        <option value="720">30 ngày</option>
        <option value="custom">Tùy chỉnh ngày giờ</option>
      </select>
    </label>
    {expiration === 'custom' && <label>
      Ngày giờ hết hạn<span className="required">*</span>
      <input name="expiresAt" type="datetime-local" required />
      <small>Theo múi giờ trên thiết bị của bạn.</small>
    </label>}
    <div className="omni-model-picker">
      <div className="section-title"><h3>Model được phép sử dụng<span className="required">*</span></h3><span className="count-badge">{selected.length}</span></div>
      {error ? <ErrorNotice message={error} retry={refresh} /> : loading ? <Loading /> : <>
        <SearchField value={query} onChange={setQuery} placeholder="Tìm model hoặc nhà cung cấp…" />
        {filtered.length ? <div className="omni-model-list" role="group" aria-label="Model được phép sử dụng">{filtered.map((model) => <label className="omni-model-option" key={model.fullModel}>
          <input
            type="checkbox"
            checked={selected.includes(model.fullModel)}
            onChange={(event) => setSelected((current) => event.target.checked ? [...current, model.fullModel] : current.filter((id) => id !== model.fullModel))}
          />
          <span><strong>{model.name || model.model}</strong><small>{model.fullModel}{!model.available && ' · Không còn khả dụng'}</small></span>
        </label>)}</div> : <EmptyState
          icon="key"
          title={choices.length ? 'Không tìm thấy model' : 'Chưa có model khả dụng'}
          description={choices.length ? 'Thử từ khóa khác. Các model đã chọn vẫn được giữ lại.' : 'Cần có model khả dụng trên OmniRoute để tạo key.'}
        />}
      </>}
    </div>
  </Editor>
}

function CreatedKey({ keyData, onClose }: { keyData: CreatedOmniRouteKey, onClose: () => void }) {
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')
  return <Modal title="Đã tạo key OmniRoute" description={keyData.name} onClose={onClose}>
    <div className="info-notice"><Icon name="key" />Key chỉ hiển thị một lần. Hãy sao chép và lưu lại trước khi đóng.</div>
    <label className="omni-secret">
      API key
      <input aria-label="API key vừa tạo" className="mono" value={keyData.apiKey} readOnly autoComplete="off" spellCheck={false} onFocus={(event) => event.currentTarget.select()} />
    </label>
    <p className="muted">Hết hạn: {dateFormat.format(new Date(keyData.expiresAt))}</p>
    {error && <ErrorNotice message={error} />}
    <div className="modal-footer">
      <button className="button" onClick={onClose}>Đã lưu, đóng</button>
      <button className="button primary" onClick={async () => {
        setError('')
        try {
          await navigator.clipboard.writeText(keyData.apiKey)
          setCopied(true)
        } catch {
          setError('Không sao chép tự động được. Hãy chọn và sao chép key trong ô phía trên.')
        }
      }}>{copied ? <><Icon name="check" size={16} />Đã sao chép</> : 'Sao chép key'}</button>
    </div>
    {copied && <span className="sr-only" role="status">Đã sao chép API key.</span>}
  </Modal>
}
