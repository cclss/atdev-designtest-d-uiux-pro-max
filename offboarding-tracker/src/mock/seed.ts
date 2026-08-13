import {
  CHECKLIST_CATEGORIES,
  CHECKLIST_CATEGORY_LABELS,
  type ChecklistItem,
  type Department,
  type HandoverEntry,
  type Leaver,
} from '../types/domain'

// Fixed "today" for the mock dataset so seeded due dates/last-working-days are stable
// across runs (this is mock data, not live data — no Date.now() dependency needed here).
const TODAY = '2026-08-13'

export const DEPARTMENTS: Department[] = [
  { id: 'dept-dev', name: '개발팀' },
  { id: 'dept-sales', name: '영업팀' },
  { id: 'dept-design', name: '디자인팀' },
]

export const LEAVERS: Leaver[] = [
  {
    id: 'leaver-1',
    name: '김민준',
    username: 'user',
    departmentId: 'dept-dev',
    lastWorkingDay: '2026-08-31',
    managerApproved: false,
  },
  {
    id: 'leaver-2',
    name: '이서연',
    departmentId: 'dept-sales',
    username: 'leaver2',
    lastWorkingDay: '2026-08-20',
    managerApproved: true,
    managerApprovedAt: '2026-08-05',
  },
  {
    id: 'leaver-3',
    name: '박도윤',
    departmentId: 'dept-design',
    username: 'leaver3',
    lastWorkingDay: '2026-09-10',
    managerApproved: false,
  },
]

function defaultAssignee(category: (typeof CHECKLIST_CATEGORIES)[number]): string {
  switch (category) {
    case 'account':
      return 'IT팀'
    case 'equipment':
      return 'IT팀'
    case 'access_card':
      return '총무팀'
    case 'corporate_card':
      return '재무팀'
    case 'document':
      return '인사팀'
  }
}

function seedChecklistForLeaver(leaver: Leaver): ChecklistItem[] {
  return CHECKLIST_CATEGORIES.map((category, index) => ({
    id: `${leaver.id}-item-${category}`,
    leaverId: leaver.id,
    category,
    title: `${CHECKLIST_CATEGORY_LABELS[category]} 회수`,
    assignee: defaultAssignee(category),
    dueDate: leaver.lastWorkingDay,
    // seed a bit of variety so the mock data isn't all-or-nothing
    done: leaver.id === 'leaver-2' && index < 3,
  }))
}

export const CHECKLIST_ITEMS: ChecklistItem[] = LEAVERS.flatMap(seedChecklistForLeaver)

export const HANDOVER_ENTRIES: HandoverEntry[] = []

export const MOCK_TODAY = TODAY
