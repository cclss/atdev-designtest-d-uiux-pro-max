import { MOCK_TODAY } from '../mock/seed'

/** Days remaining from the fixed mock "today" until the given ISO date (floored at 0). */
export function daysUntil(dateIso: string): number {
  const ms = new Date(dateIso).getTime() - new Date(MOCK_TODAY).getTime()
  return Math.max(0, Math.ceil(ms / (1000 * 60 * 60 * 24)))
}
