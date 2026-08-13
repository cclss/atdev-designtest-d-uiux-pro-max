import { useMemo } from 'react'
import { useAuth } from '../../auth/useAuth'
import { useMockData } from '../../store/useMockData'
import { MOCK_TODAY } from '../../mock/seed'
import { computeDashboardMetrics } from './dashboardMetrics'
import './DashboardPage.css'

/**
 * Admin-side dashboard route (`/admin/dashboard`): 3 summary cards derived
 * live from the shared MockDataContext (leavers + checklistItems). Manager
 * accounts are scoped to their own department, mirroring LeaversListPage.
 * Read-only — no store mutation happens here, so any checklist toggle or
 * new leaver added elsewhere in the same session recomputes these cards on
 * the next render (useMemo depends directly on the context arrays).
 */
export function DashboardPage() {
  const { session } = useAuth()
  const { leavers, checklistItems } = useMockData()

  const scopedLeavers = useMemo(
    () => (session?.role === 'manager' ? leavers.filter((l) => l.departmentId === session.departmentId) : leavers),
    [leavers, session],
  )

  const scopedChecklistItems = useMemo(() => {
    const scopedIds = new Set(scopedLeavers.map((l) => l.id))
    return checklistItems.filter((item) => scopedIds.has(item.leaverId))
  }, [checklistItems, scopedLeavers])

  const metrics = useMemo(
    () => computeDashboardMetrics(scopedLeavers, scopedChecklistItems, MOCK_TODAY),
    [scopedLeavers, scopedChecklistItems],
  )

  return (
    <div>
      <h1 className="dashboard-title">전체 현황</h1>
      <p className="dashboard-desc">
        {session?.role === 'manager' ? '부서 기준 현황입니다.' : '전체 기준 현황입니다.'}
      </p>

      <div className="dashboard-cards">
        <section className="dashboard-card" aria-label="이번 달 퇴사자 수">
          <span className="dashboard-card-label">이번 달 퇴사자</span>
          <span className="dashboard-card-value">{metrics.thisMonthLeavers}</span>
          <span className="dashboard-card-unit">명</span>
        </section>
        <section className="dashboard-card dashboard-card-danger" aria-label="지연 항목 수">
          <span className="dashboard-card-label">지연 항목</span>
          <span className="dashboard-card-value">{metrics.delayedItems}</span>
          <span className="dashboard-card-unit">건</span>
        </section>
        <section className="dashboard-card dashboard-card-warning" aria-label="마감 임박 항목 수">
          <span className="dashboard-card-label">마감 임박 (D-3 이내)</span>
          <span className="dashboard-card-value">{metrics.dueSoonItems}</span>
          <span className="dashboard-card-unit">건</span>
        </section>
      </div>
    </div>
  )
}
