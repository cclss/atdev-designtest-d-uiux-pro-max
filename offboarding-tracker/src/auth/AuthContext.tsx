import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { AuthContext, type Session } from './auth-context'
import { findAccount, type MockAccount } from './users'

function toSession(account: MockAccount): Session {
  return {
    username: account.username,
    role: account.role,
    displayName: account.displayName,
    departmentId: account.departmentId,
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)

  const login = useCallback((username: string, password: string): boolean => {
    const account = findAccount(username, password)
    if (!account) return false
    setSession(toSession(account))
    return true
  }, [])

  const logout = useCallback(() => {
    setSession(null)
  }, [])

  const value = useMemo(() => ({ session, login, logout }), [session, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
