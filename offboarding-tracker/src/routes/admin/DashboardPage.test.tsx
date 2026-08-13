import { useEffect, type ReactNode } from 'react'
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { DashboardPage } from './DashboardPage'
import { computeDashboardMetrics } from './dashboardMetrics'
import { AuthProvider } from '../../auth/AuthContext'
import { useAuth } from '../../auth/useAuth'
import { MockDataProvider } from '../../store/MockDataContext'
import { useMockData } from '../../store/useMockData'
import type { ChecklistItem, Leaver } from '../../types/domain'

/** Logs in as the given account before rendering children — mirrors the other admin page tests. */
function LoginAs({ username, children }: { username: string; children: ReactNode }) {
  const { login, session } = useAuth()
  useEffect(() => {
    if (!session) login(username, '1234')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  if (!session) return null
  return <>{children}</>
}

function renderDashboard(username: string) {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <MockDataProvider>
          <LoginAs username={username}>
            <DashboardPage />
          </LoginAs>
        </MockDataProvider>
      </AuthProvider>
    </MemoryRouter>,
  )
}

function card(label: string) {
  return screen.getByRole('region', { name: label })
}

describe('computeDashboardMetrics (pure logic)', () => {
  const leavers: Leaver[] = [
    { id: 'l1', name: 'A', username: 'a', departmentId: 'd1', lastWorkingDay: '2026-08-31', managerApproved: false },
    { id: 'l2', name: 'B', username: 'b', departmentId: 'd1', lastWorkingDay: '2026-09-05', managerApproved: false },
  ]

  function item(overrides: Partial<ChecklistItem>): ChecklistItem {
    return {
      id: 'i1',
      leaverId: 'l1',
      category: 'account',
      title: 'x',
      assignee: 'IT팀',
      dueDate: '2026-08-31',
      done: false,
      ...overrides,
    }
  }

  it('counts leavers whose lastWorkingDay falls in the same month as today', () => {
    const metrics = computeDashboardMetrics(leavers, [], '2026-08-13')
    expect(metrics.thisMonthLeavers).toBe(1)
  })

  it('counts a not-done item with a past due date as delayed', () => {
    const items = [item({ dueDate: '2026-08-10', done: false })]
    const metrics = computeDashboardMetrics(leavers, items, '2026-08-13')
    expect(metrics.delayedItems).toBe(1)
    expect(metrics.dueSoonItems).toBe(0)
  })

  it('checking off a delayed item removes it from the delayed count — proves toggle drives the dashboard number', () => {
    const items = [item({ dueDate: '2026-08-10', done: true, completedAt: '2026-08-12' })]
    const metrics = computeDashboardMetrics(leavers, items, '2026-08-13')
    expect(metrics.delayedItems).toBe(0)
  })

  it('counts a not-done item due within 3 days (inclusive) as due-soon, not delayed', () => {
    const items = [item({ dueDate: '2026-08-16', done: false })]
    const metrics = computeDashboardMetrics(leavers, items, '2026-08-13')
    expect(metrics.dueSoonItems).toBe(1)
    expect(metrics.delayedItems).toBe(0)
  })

  it('checking off a due-soon item removes it from the due-soon count', () => {
    const items = [item({ dueDate: '2026-08-16', done: true, completedAt: '2026-08-13' })]
    const metrics = computeDashboardMetrics(leavers, items, '2026-08-13')
    expect(metrics.dueSoonItems).toBe(0)
  })

  it('does not count an item due more than 3 days out as due-soon', () => {
    const items = [item({ dueDate: '2026-08-20', done: false })]
    const metrics = computeDashboardMetrics(leavers, items, '2026-08-13')
    expect(metrics.dueSoonItems).toBe(0)
    expect(metrics.delayedItems).toBe(0)
  })
})

describe('DashboardPage', () => {
  it('shows the 3 cards computed over all leavers for the hr role', async () => {
    renderDashboard('admin')
    expect(await screen.findByRole('heading', { name: '전체 현황' })).toBeInTheDocument()

    // Seeded: 김민준(08-31)/이서연(08-20) fall in August 2026, 박도윤(09-10) doesn't → 2.
    expect(within(card('이번 달 퇴사자 수')).getByText('2')).toBeInTheDocument()
    // None of the seeded due dates (08-31 / 08-20 / 09-10) are before MOCK_TODAY(08-13) or within 3 days of it.
    expect(within(card('지연 항목 수')).getByText('0')).toBeInTheDocument()
    expect(within(card('마감 임박 항목 수')).getByText('0')).toBeInTheDocument()
  })

  it('scopes the cards to the manager department', async () => {
    renderDashboard('manager')
    expect(await screen.findByRole('heading', { name: '전체 현황' })).toBeInTheDocument()
    // manager (dept-dev) only has 김민준 (08-31) → 1.
    expect(within(card('이번 달 퇴사자 수')).getByText('1')).toBeInTheDocument()
  })

  it('updates the this-month-leavers card immediately when a leaver is added elsewhere in the same session', async () => {
    function AddThisMonthLeaver() {
      const { addLeaver } = useMockData()
      useEffect(() => {
        addLeaver({
          name: '신규',
          username: 'new-leaver',
          departmentId: 'dept-dev',
          lastWorkingDay: '2026-08-25',
        })
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [])
      return null
    }

    render(
      <MemoryRouter>
        <AuthProvider>
          <MockDataProvider>
            <LoginAs username="admin">
              <>
                <AddThisMonthLeaver />
                <DashboardPage />
              </>
            </LoginAs>
          </MockDataProvider>
        </AuthProvider>
      </MemoryRouter>,
    )

    // 2 seeded (김민준/이서연) + the newly added leaver = 3, reflected without remount.
    expect(await within(card('이번 달 퇴사자 수')).findByText('3')).toBeInTheDocument()
  })
})
