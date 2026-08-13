// Mock domain schema for the offboarding tracker.
// All data here is in-memory mock data — no backend/persistence.

/** Role assigned at login. hr/manager share the admin-side UI; leaver gets its own. */
export type Role = 'hr' | 'manager' | 'leaver'

/** A department, used for the user-department mapping (manager scoping, leaver grouping). */
export interface Department {
  id: string
  name: string
}

/** The 5 required checklist categories for offboarding recovery items. */
export type ChecklistCategory =
  | 'account' // 계정 권한
  | 'equipment' // 장비
  | 'access_card' // 출입증
  | 'corporate_card' // 법인카드
  | 'document' // 문서 반납

export const CHECKLIST_CATEGORY_LABELS: Record<ChecklistCategory, string> = {
  account: '계정 권한',
  equipment: '장비',
  access_card: '출입증',
  corporate_card: '법인카드',
  document: '문서 반납',
}

export const CHECKLIST_CATEGORIES: ChecklistCategory[] = [
  'account',
  'equipment',
  'access_card',
  'corporate_card',
  'document',
]

/** Overall status of a leaver's offboarding process. */
export type LeaverStatus = 'in_progress' | 'delayed' | 'completed'

/** A single recovery/checklist item belonging to one leaver. */
export interface ChecklistItem {
  id: string
  leaverId: string
  category: ChecklistCategory
  title: string
  assignee: string
  dueDate: string // ISO date
  done: boolean
  completedAt?: string // ISO date, set when done
}

/** A person scheduled to leave the company (퇴사 예정자). */
export interface Leaver {
  id: string
  name: string
  /** login username, for the leaver-side account that maps to this person (mock user-dept mapping) */
  username: string
  departmentId: string
  lastWorkingDay: string // ISO date
  managerApproved: boolean
  managerApprovedAt?: string
}

/** A handover entry: what is being passed on, and to whom. */
export interface HandoverEntry {
  id: string
  leaverId: string
  item: string
  recipient: string
  note: string
  createdAt: string // ISO date
}

/** Derived, read-only view of a leaver's progress. */
export interface LeaverProgress {
  leaverId: string
  totalItems: number
  completedItems: number
  percent: number
  status: LeaverStatus
}
