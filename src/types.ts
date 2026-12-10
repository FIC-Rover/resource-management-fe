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
export type View = 'overview' | 'users' | 'departments' | 'projects'
