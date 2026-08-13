import type { ChecklistItem, Leaver } from '../../types/domain'

const DAY_MS = 1000 * 60 * 60 * 24
const DUE_SOON_WINDOW_DAYS = 3

export interface DashboardMetrics {
  /** Leavers whose lastWorkingDay falls in the same year-month as `today`. */
  thisMonthLeavers: number
  /** Not-done checklist items whose due date has already passed `today` — same predicate as MockDataContext's getProgress (`dueDate < today`), so this stays consistent with the 지연 status shown on the list/detail pages. */
  delayedItems: number
  /** Not-done, not-yet-overdue checklist items due within DUE_SOON_WINDOW_DAYS of `today`. */
  dueSoonItems: number
}

function isSameMonth(dateIso: string, todayIso: string): boolean {
  return dateIso.slice(0, 7) === todayIso.slice(0, 7)
}

function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((new Date(toIso).getTime() - new Date(fromIso).getTime()) / DAY_MS)
}

/**
 * Pure metrics calculation, kept independent of the React context so it can be
 * exercised directly with synthetic leaver/checklist data — the seeded mock
 * data (MOCK_TODAY = 2026-08-13) happens to have no overdue/due-soon items,
 * so this is what actually proves a checklist toggle moves the delayed/
 * due-soon counts, in addition to the live-store integration tests.
 */
export function computeDashboardMetrics(
  leavers: Leaver[],
  checklistItems: ChecklistItem[],
  today: string,
): DashboardMetrics {
  const thisMonthLeavers = leavers.filter((leaver) => isSameMonth(leaver.lastWorkingDay, today)).length

  let delayedItems = 0
  let dueSoonItems = 0
  for (const item of checklistItems) {
    if (item.done) continue
    if (item.dueDate < today) {
      delayedItems += 1
    } else if (daysBetween(today, item.dueDate) <= DUE_SOON_WINDOW_DAYS) {
      dueSoonItems += 1
    }
  }

  return { thisMonthLeavers, delayedItems, dueSoonItems }
}
