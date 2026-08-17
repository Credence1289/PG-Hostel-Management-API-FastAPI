import { http } from './api'
import type { AuthTokens, MeResponse, RegisterForm } from '../types'

export async function loginUser(email: string, password: string) {
  const { data } = await http.post<AuthTokens>('/auth/login', { email, password })
  return data
}

export async function registerUser(payload: RegisterForm) {
  const { data } = await http.post('/auth/register', payload)
  return data
}

export async function fetchMe() {
  const { data } = await http.get<MeResponse>('/auth/me')
  return data
}
