import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { errorMessage } from '../lib/api'
import { Icon } from './Icon'
import type { IconName } from './Icon'
import { PAGE_SIZE } from '../lib/list'

export function EmptyState({ title, description, icon = 'search', action }: {
  title: string
  description: string
  icon?: IconName
  action?: ReactNode
}) {
  return <div className="empty-state">
    <span className="empty-icon">
      <Icon name={icon} size={27} />
    </span>
    <h3>{title}</h3>
    <p>{description}</p>
    {action}
  </div>
}

export function ErrorNotice({ message, retry }: {
  message: string
  retry?: () => void
}) {
  return <div className="error-notice" role="alert">
    <Icon name="alert" />
    <span>{message}</span>
    {retry && <button className="text-button" onClick={retry}>Thử lại</button>}
  </div>
}

export function Loading() {
  return <div className="loading" role="status">
    <span className="spinner" />
    Đang tải dữ liệu…
  </div>
}

export function Modal({ title, description, children, onClose, busy = false, wide = false }: {
  title: string
  description?: string
  children: ReactNode
  onClose: () => void
  busy?: boolean
  wide?: boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  useEffect(() => {
    const element = dialog.current!
    const previous = document.activeElement as HTMLElement | null
    element.showModal()
    return () => {
      element.close()
      previous?.focus()
    }
  }, [])
  return <dialog
    ref={dialog}
    className={`modal ${wide ? 'modal-wide' : ''}`}
    aria-labelledby={titleId}
    aria-describedby={description ? descriptionId : undefined}
    onCancel={(event) => {
      event.preventDefault()
      if (!busy) onClose()
    }}
    onClick={(event) => {
      if (event.target !== event.currentTarget || busy) return
      const bounds = event.currentTarget.getBoundingClientRect()
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose()
    }}
  >
    <div className="modal-heading">
      <div>
        <h2 id={titleId}>{title}</h2>
        {description && <p id={descriptionId}>{description}</p>}
      </div>
      <button
        className="icon-button"
        aria-label="Đóng"
        onClick={onClose}
        disabled={busy}
      >
        <Icon name="close" />
      </button>
    </div>
    {children}
  </dialog>
}

export function Editor({ title, description, onClose, onSave, children, submitLabel = 'Lưu thay đổi' }: {
  title: string
  description?: string
  onClose: () => void
  onSave: (data: FormData) => Promise<void>
  children: ReactNode
  submitLabel?: string
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy)
      return
    const form = event.currentTarget
    const data = new FormData(form)
    for (const [key, value] of data) {
      if (typeof value === 'string' && !value.trim()) {
        const field = form.elements.namedItem(key)
        if (field instanceof HTMLInputElement) {
          field.setCustomValidity('Vui lòng nhập nội dung, không chỉ khoảng trắng.')
          field.reportValidity()
        }
        return
      }
    }
    setBusy(true)
    setError('')
    try {
      await onSave(data)
    }
    catch (error) {
      setError(errorMessage(error))
      setBusy(false)
    }
  }
  return <Modal
    title={title}
    description={description}
    onClose={onClose}
    busy={busy}
  >
    <form
      onSubmit={submit}
      onInput={(event) => {
        if (event.target instanceof HTMLInputElement)
          event.target.setCustomValidity('')
      }}
    >
      <fieldset className="form-fields" disabled={busy}>{children}</fieldset>
      {error && <ErrorNotice message={error} />}
      <div className="modal-footer">
        <button
          type="button"
          className="button"
          onClick={onClose}
          disabled={busy}
        >Hủy</button>
        <button className="button primary" disabled={busy}>{busy ? <><span className="spinner" />Đang lưu…</> : submitLabel}</button>
      </div>
    </form>
  </Modal>
}

export function DeleteDialog({ name, description, onClose, onDelete }: {
  name: string
  description: string
  onClose: () => void
  onDelete: () => Promise<void>
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  return <Modal
    title={`Xóa ${name}?`}
    description={description}
    onClose={onClose}
    busy={busy}
  >
    <div className="delete-warning">
      <Icon name="alert" />
      <p>Thao tác này không thể hoàn tác.</p>
    </div>
    {error && <ErrorNotice message={error} />}
    <div className="modal-footer">
      <button
        className="button"
        onClick={onClose}
        disabled={busy}
        autoFocus
      >Giữ lại</button>
      <button
        className="button danger"
        disabled={busy}
        onClick={async () => {
          if (busy)
            return
          setBusy(true)
          try {
            await onDelete()
          }
          catch (error) {
            setError(errorMessage(error))
            setBusy(false)
          }
        }}
      >{busy ? 'Đang xóa…' : 'Xác nhận xóa'}</button>
    </div>
  </Modal>
}

export function SearchField({ value, onChange, placeholder = 'Tìm kiếm…' }: {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}) {
  return <div className="search-field">
    <Icon name="search" size={18} />
    <input
      type="search"
      aria-label={placeholder}
      placeholder={placeholder}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  </div>
}

export function Avatar({ name, id = 0 }: {
  name: string
  id?: number
}) {
  const initials = name.trim().split(/\s+/).slice(-2).map((part) => part[0]).join('')
  return <span className={`avatar avatar-${id % 4}`} aria-hidden="true">{initials}</span>
}

export function Pagination({ page, total, onChange }: {
  page: number
  total: number
  onChange: (page: number) => void
}) {
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  return <div className="pagination">
    <span>{total ? `${page * PAGE_SIZE + 1}–${Math.min((page + 1) * PAGE_SIZE, total)} trong ${total} kết quả` : '0 kết quả'}</span>
    <div>
      <button
        className="icon-button previous"
        aria-label="Trang trước"
        disabled={page === 0}
        onClick={() => onChange(page - 1)}
      >
        <Icon name="chevron" size={17} />
      </button>
      <span>{`Trang ${page + 1} / ${pages}`}</span>
      <button
        className="icon-button"
        aria-label="Trang sau"
        disabled={page >= pages - 1}
        onClick={() => onChange(page + 1)}
      >
        <Icon name="chevron" size={17} />
      </button>
    </div>
  </div>
}
