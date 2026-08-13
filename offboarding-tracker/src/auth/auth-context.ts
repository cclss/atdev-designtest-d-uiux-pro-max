import { createContext } from 'react'
import type { Role } from '../types/domain'

export interface Session {
  username: string
  role: Role
  displayName: string
  departmentId?: string
}

export interface AuthContextValue {
  session: Session | null
  /** Returns true on success. On failure, session stays null and caller shows an error. */
  login: (username: string, password: string) => boolean
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)
