import type { User } from '../types/api'
import { ApiError, request } from './http'

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput extends LoginInput {
  name: string
  password_confirmation: string
}

const session = true

export const account = {
  /** null means "not logged in", which is a normal answer and not an error. */
  current: () =>
    request<{ data: User | null }>('/user', { session }).then((r) => r.data),
  login: (input: LoginInput) => request<{ data: User }>('/login', { session, method: 'POST', body: input }).then((r) => r.data),
  register: (input: RegisterInput) => request<{ data: User }>('/register', { session, method: 'POST', body: input }).then((r) => r.data),
  logout: () =>
    request<null>('/logout', { session, method: 'POST' }).catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 401) return null // already logged out
      throw error
    }),
}
