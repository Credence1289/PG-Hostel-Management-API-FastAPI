import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { http, setAuthToken } from '../services/api'
import type { MeResponse, Role } from '../types'

interface AuthContextValue {
  user: MeResponse['user'] | null
  role: Role | null
  loading: boolean
  isAuthenticated: boolean
  login: (token: string, user: MeResponse['user']) => void
  logout: () => void
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<MeResponse['user'] | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshProfile = async () => {
    const token = localStorage.getItem('access_token')
    if (!token) {
      setUser(null)
      setLoading(false)
      return
    }

    try {
      const { data } = await http.get<MeResponse>('/auth/me')
      setUser(data.user)
    } catch {
      setAuthToken(null)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refreshProfile()
  }, [])

  const login = (token: string, nextUser: MeResponse['user']) => {
    setAuthToken(token)
    setUser(nextUser)
  }

  const logout = () => {
    setAuthToken(null)
    setUser(null)
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      role: user?.role ?? null,
      loading,
      isAuthenticated: Boolean(user),
      login,
      logout,
      refreshProfile,
    }),
    [loading, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
