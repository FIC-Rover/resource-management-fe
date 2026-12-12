import { accessToken } from '../auth/keycloak'
import type { CreatedOmniRouteKey, Department, OmniRouteKey, OmniRouteKeyInput, OmniRouteModel, Project, User, UserInput } from '../types'

const baseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')

const messages: Record<number, string> = {
  401: 'Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.',
  403: 'Bạn không có quyền thực hiện thao tác này.',
  400: 'Thông tin chưa hợp lệ. Vui lòng kiểm tra lại các trường.',
  404: 'Dữ liệu không còn tồn tại. Vui lòng tải lại danh sách.',
  409: 'Dữ liệu bị trùng hoặc vẫn đang được sử dụng.',
}

const reasons: Record<string, string> = {
  'Department name already exists.': 'Tên phòng ban đã tồn tại.',
  'Project name already exists.': 'Tên dự án đã tồn tại.',
  'Department still has users.': 'Phòng ban vẫn còn nhân sự nên chưa thể xóa.',
  'Key not found.': 'Key không còn tồn tại. Vui lòng tải lại danh sách.',
  'External service request failed.': 'Không kết nối được OmniRoute. Vui lòng thử lại sau.',
  'OmniRoute returned an invalid API key.': 'OmniRoute trả về key không hợp lệ. Vui lòng thử lại sau.',
  'OmniRoute returned an invalid model list.': 'OmniRoute trả về danh sách model không hợp lệ. Vui lòng thử lại sau.',
}
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await accessToken()
  let response: Response
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers: { ...options.headers, Authorization: `Bearer ${token}`, ...(options.body ? { 'Content-Type': 'application/json' } : {}) },
    })
  }
  catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError')
      throw error
    throw new Error('Không kết nối được máy chủ. Vui lòng thử lại sau.', { cause: error })
  }
  if (!response.ok) {
    const problem = await response.json().catch(() => null)
    const reason = problem?.detail || problem?.message
    throw new Error(reasons[reason] || messages[response.status] || 'Máy chủ chưa xử lý được yêu cầu. Vui lòng thử lại.')
  }
  if (response.status === 204)
    return undefined as T
  const body = await response.text()
  if (!body) return undefined as T
  if (!response.headers.get('content-type')?.includes('json')) {
    throw new Error('Chưa kết nối đúng API. Vui lòng kiểm tra cấu hình máy chủ.')
  }
  return JSON.parse(body) as T
}
// BE returns arrays without a total count. Read every page for complete lists.
async function list<T>(path: string, signal?: AbortSignal): Promise<T[]> {
  const items: T[] = []
  for (let page = 0; ; page++) {
    const separator = path.includes('?') ? '&' : '?'
    const batch = await request<T[]>(`${path}${separator}page=${page}&size=100`, { signal })
    if (!Array.isArray(batch))
      throw new Error('Dữ liệu máy chủ trả về không hợp lệ.')
    items.push(...batch)
    if (batch.length < 100)
      return items
  }
}

function collection<T, Input>(path: string) {
  return {
    list: (signal?: AbortSignal) => list<T>(path, signal),
    save: (data: Input, id?: number) => request<T>(id === undefined ? path : `${path}/${id}`, {
      method: id === undefined ? 'POST' : 'PUT',
      body: JSON.stringify(data),
    }),
    remove: (id: number) => request<void>(`${path}/${id}`, { method: 'DELETE' }),
  }
}

export const api = {
  omniRoute: {
    models: (signal?: AbortSignal) => request<OmniRouteModel[]>('/omniroute/models', { signal }),
    keys: (signal?: AbortSignal) => list<OmniRouteKey>('/omniroute/me/keys', signal),
    allKeys: (signal?: AbortSignal) => list<OmniRouteKey>('/omniroute/keys', signal),
    createKey: (data: OmniRouteKeyInput) => request<CreatedOmniRouteKey>('/omniroute/me/keys', {
      method: 'POST',
      body: JSON.stringify(data),
      cache: 'no-store',
    }),
    updateKey: (keyId: number, data: OmniRouteKeyInput) => request<OmniRouteKey>(`/omniroute/me/keys/${keyId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    deleteKey: (keyId: number) => request<void>(`/omniroute/me/keys/${keyId}`, { method: 'DELETE' }),
    deleteAnyKey: (keyId: number) => request<void>(`/omniroute/keys/${keyId}`, { method: 'DELETE' }),
  },
  departments: collection<Department, { name: string }>('/departments'),
  projects: {
    ...collection<Project, { name: string }>('/projects'),
    members: (id: number, signal?: AbortSignal) => list<User>(`/projects/${id}/users`, signal),
    setMember: (id: number, userId: number, add: boolean) => request<void>(`/projects/${id}/users/${userId}`, { method: add ? 'PUT' : 'DELETE' }),
  },
  users: {
    ...collection<User, UserInput>('/users'),
    projects: (id: number, signal?: AbortSignal) => list<Project>(`/users/${id}/projects`, signal),
  },
}
export async function loadWorkspace(signal: AbortSignal) {
  const [departments, projects, users] = await Promise.all([
    api.departments.list(signal), api.projects.list(signal), api.users.list(signal),
  ])
  return { departments, projects, users }
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Đã có lỗi xảy ra. Vui lòng thử lại.'
}
