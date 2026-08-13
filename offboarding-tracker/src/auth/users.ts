import type { Role } from '../types/domain'

/** A hardcoded account. Password check is intentionally loose (mock auth, no backend). */
export interface MockAccount {
  username: string
  password: string
  role: Role
  displayName: string
  /** set for the 'manager' role — scopes which department's leavers they see */
  departmentId?: string
}

// Exactly the 3 accounts specified by the assignment. All passwords are "1234".
export const MOCK_ACCOUNTS: MockAccount[] = [
  { username: 'admin', password: '1234', role: 'hr', displayName: '인사 담당' },
  {
    username: 'manager',
    password: '1234',
    role: 'manager',
    displayName: '부서장',
    departmentId: 'dept-dev',
  },
  { username: 'user', password: '1234', role: 'leaver', displayName: '퇴사자 사용자' },
]

export function findAccount(username: string, password: string): MockAccount | undefined {
  return MOCK_ACCOUNTS.find((a) => a.username === username && a.password === password)
}

/** Which top-level route section a role lands on after login. */
export function entryPathForRole(role: Role): string {
  return role === 'leaver' ? '/leaver' : '/admin'
}
