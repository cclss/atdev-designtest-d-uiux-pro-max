import { createContext } from 'react'
import type {
  ChecklistItem,
  Department,
  HandoverEntry,
  Leaver,
  LeaverProgress,
} from '../types/domain'

export interface MockDataContextValue {
  departments: Department[]
  leavers: Leaver[]
  checklistItems: ChecklistItem[]
  handoverEntries: HandoverEntry[]
  /** Toggles a checklist item's done state. Shared between admin and leaver sides. */
  toggleChecklistItem: (itemId: string) => void
  /** Marks a leaver as approved by their manager. */
  approveByManager: (leaverId: string) => void
  /** Registers a new leaver with a freshly seeded checklist. */
  addLeaver: (input: Omit<Leaver, 'id' | 'managerApproved' | 'managerApprovedAt'>) => Leaver
  /** Records a handover entry for a leaver. */
  addHandoverEntry: (input: Omit<HandoverEntry, 'id' | 'createdAt'>) => HandoverEntry
  /** Derived progress (completed/total, percent, status) for one leaver. */
  getProgress: (leaverId: string) => LeaverProgress
  /** Department lookup helper. */
  getDepartmentName: (departmentId: string) => string
}

export const MockDataContext = createContext<MockDataContextValue | undefined>(undefined)
