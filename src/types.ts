export interface Department {
  id: number
  name: string
}

export interface Project {
  id: number
  name: string
}

export interface User {
  id: number
  fullName: string
  email: string
  departmentId: number
}
export type UserInput = Pick<User, 'fullName' | 'email'> & {
  departmentId?: number
}
export type View = 'overview' | 'users' | 'departments' | 'projects' | 'api-keys'

export interface OmniRouteModel {
  provider: string
  model: string
  name: string
  fullModel: string
  available: boolean
}

export interface OmniRouteKey {
  id: number
  ownerSub: string
  ownerName: string
  name: string
  allowedModels: string[]
  active: boolean
  expiresAt: string
}

export interface OmniRouteKeyInput {
  name: string
  allowedModels: string[]
  expiresAt?: string
}

export type CreatedOmniRouteKey = OmniRouteKey & { apiKey: string }
