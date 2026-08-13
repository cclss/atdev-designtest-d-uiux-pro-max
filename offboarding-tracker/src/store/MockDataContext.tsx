import { useCallback, useMemo, useState, type ReactNode } from 'react'
import {
  CHECKLIST_CATEGORIES,
  CHECKLIST_CATEGORY_LABELS,
  type ChecklistCategory,
  type ChecklistItem,
  type Department,
  type HandoverEntry,
  type Leaver,
  type LeaverStatus,
} from '../types/domain'
import { CHECKLIST_ITEMS, DEPARTMENTS, HANDOVER_ENTRIES, LEAVERS, MOCK_TODAY } from '../mock/seed'
import { MockDataContext, type MockDataContextValue } from './mock-data-context'

let idCounter = 0
function nextId(prefix: string): string {
  idCounter += 1
  return `${prefix}-${idCounter}`
}

function computeStatus(completed: number, total: number, hasOverdue: boolean): LeaverStatus {
  if (total > 0 && completed === total) return 'completed'
  if (hasOverdue) return 'delayed'
  return 'in_progress'
}

// Default assignee per category, mirroring mock/seed.ts's seed-time defaults
// (kept local rather than importing from seed.ts: seed.ts is fixture data for
// the initial dataset, not a shared runtime dependency for newly-registered
// leavers).
const DEFAULT_ASSIGNEE: Record<ChecklistCategory, string> = {
  account: 'IT팀',
  equipment: 'IT팀',
  access_card: '총무팀',
  corporate_card: '재무팀',
  document: '인사팀',
}

/** Seeds the 5 required checklist categories for a freshly-registered leaver. */
function seedChecklistForNewLeaver(leaver: Leaver): ChecklistItem[] {
  return CHECKLIST_CATEGORIES.map((category) => ({
    id: `${leaver.id}-item-${category}`,
    leaverId: leaver.id,
    category,
    title: `${CHECKLIST_CATEGORY_LABELS[category]} 회수`,
    assignee: DEFAULT_ASSIGNEE[category],
    dueDate: leaver.lastWorkingDay,
    done: false,
  }))
}

export function MockDataProvider({ children }: { children: ReactNode }) {
  const [departments] = useState<Department[]>(DEPARTMENTS)
  const [leavers, setLeavers] = useState<Leaver[]>(LEAVERS)
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>(CHECKLIST_ITEMS)
  const [handoverEntries, setHandoverEntries] = useState<HandoverEntry[]>(HANDOVER_ENTRIES)

  const toggleChecklistItem = useCallback((itemId: string) => {
    setChecklistItems((items) =>
      items.map((item) =>
        item.id === itemId
          ? {
              ...item,
              done: !item.done,
              completedAt: !item.done ? MOCK_TODAY : undefined,
            }
          : item,
      ),
    )
  }, [])

  const approveByManager = useCallback((leaverId: string) => {
    setLeavers((prev) =>
      prev.map((leaver) =>
        leaver.id === leaverId
          ? { ...leaver, managerApproved: true, managerApprovedAt: MOCK_TODAY }
          : leaver,
      ),
    )
  }, [])

  const addLeaver = useCallback(
    (input: Omit<Leaver, 'id' | 'managerApproved' | 'managerApprovedAt'>): Leaver => {
      const leaver: Leaver = {
        ...input,
        // 'leaver-new' (not 'leaver') so generated ids can never collide with
        // the seeded 'leaver-1'/'leaver-2'/'leaver-3' ids from mock/seed.ts.
        id: nextId('leaver-new'),
        managerApproved: false,
      }
      setLeavers((prev) => [...prev, leaver])
      setChecklistItems((prev) => [...prev, ...seedChecklistForNewLeaver(leaver)])
      return leaver
    },
    [],
  )

  const addHandoverEntry = useCallback(
    (input: Omit<HandoverEntry, 'id' | 'createdAt'>): HandoverEntry => {
      const entry: HandoverEntry = {
        ...input,
        id: nextId('handover'),
        createdAt: MOCK_TODAY,
      }
      setHandoverEntries((prev) => [...prev, entry])
      return entry
    },
    [],
  )

  const getProgress = useCallback(
    (leaverId: string) => {
      const items = checklistItems.filter((item) => item.leaverId === leaverId)
      const completedItems = items.filter((item) => item.done).length
      const totalItems = items.length
      const hasOverdue = items.some((item) => !item.done && item.dueDate < MOCK_TODAY)
      return {
        leaverId,
        totalItems,
        completedItems,
        percent: totalItems === 0 ? 0 : Math.round((completedItems / totalItems) * 100),
        status: computeStatus(completedItems, totalItems, hasOverdue),
      }
    },
    [checklistItems],
  )

  const getDepartmentName = useCallback(
    (departmentId: string): string => departments.find((d) => d.id === departmentId)?.name ?? '미지정',
    [departments],
  )

  const value = useMemo<MockDataContextValue>(
    () => ({
      departments,
      leavers,
      checklistItems,
      handoverEntries,
      toggleChecklistItem,
      approveByManager,
      addLeaver,
      addHandoverEntry,
      getProgress,
      getDepartmentName,
    }),
    [
      departments,
      leavers,
      checklistItems,
      handoverEntries,
      toggleChecklistItem,
      approveByManager,
      addLeaver,
      addHandoverEntry,
      getProgress,
      getDepartmentName,
    ],
  )

  return <MockDataContext.Provider value={value}>{children}</MockDataContext.Provider>
}
