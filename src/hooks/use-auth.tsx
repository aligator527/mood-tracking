import * as React from "react"
import { useQueryClient } from "@tanstack/react-query"
import {
  fetchMe,
  login as apiLogin,
  loginMfa as apiLoginMfa,
  logout as apiLogout,
  register as apiRegister,
  updateProfile as apiUpdateProfile,
  type MfaChallenge,
} from "@/lib/api"
import type { User } from "@/lib/types"

interface AuthContextValue {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<{ mfaRequired: boolean; mfaToken?: string }>
  completeMfa: (mfaToken: string, code: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  refresh: () => Promise<void>
  setUser: (user: User) => void
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = React.useState<User | null>(null)
  const [loading, setLoading] = React.useState(true)
  const queryClient = useQueryClient()

  const refresh = React.useCallback(async () => {
    try {
      const me = await fetchMe()
      setUserState(me)
    } catch {
      setUserState(null)
    }
  }, [])

  React.useEffect(() => {
    void refresh().finally(() => setLoading(false))
  }, [refresh])

  const login = React.useCallback(async (email: string, password: string) => {
    const result = await apiLogin({ email, password })
    if ("mfaRequired" in result) {
      return { mfaRequired: true, mfaToken: (result as MfaChallenge).mfaToken }
    }
    setUserState(result.user)
    return { mfaRequired: false }
  }, [])

  const completeMfa = React.useCallback(async (mfaToken: string, code: string) => {
    const result = await apiLoginMfa({ mfaToken, code })
    setUserState(result.user)
  }, [])

  const register = React.useCallback(async (name: string, email: string, password: string) => {
    const result = await apiRegister({ name, email, password })
    setUserState(result.user)
  }, [])

  const logout = React.useCallback(async () => {
    await apiLogout()
    setUserState(null)
    queryClient.clear()
  }, [queryClient])

  const setUser = React.useCallback((next: User) => setUserState(next), [])

  const value = React.useMemo<AuthContextValue>(
    () => ({ user, loading, login, completeMfa, register, logout, refresh, setUser }),
    [user, loading, login, completeMfa, register, logout, refresh, setUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

 
export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}

// Convenience helper kept here to colocate profile mutations with auth state.
 
export async function persistProfile(patch: Partial<User>): Promise<User> {
  return apiUpdateProfile(patch)
}
