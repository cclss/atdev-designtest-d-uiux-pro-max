import { useAuth } from '../../auth/useAuth'
import { useMockData } from '../../store/useMockData'
import './AdminHomePage.css'

/**
 * Admin-side entry point. Deliberately minimal for this grain — the full
 * leavers list / detail / dashboard UI is out of scope here; this page only
 * proves the admin route tree renders and can read the shared mock store.
 * Manager accounts are scoped to their own department (user-dept mapping).
 */
export function AdminHomePage() {
  const { session } = useAuth()
  const { leavers, getDepartmentName, getProgress } = useMockData()

  const scopedLeavers =
    session?.role === 'manager'
      ? leavers.filter((l) => l.departmentId === session.departmentId)
      : leavers

  return (
    <div>
      <h1 className="admin-home-title">대시보드</h1>
      <p className="admin-home-desc">
        {session?.role === 'manager'
          ? `${getDepartmentName(session.departmentId ?? '')} 소속 퇴사 예정자 현황`
          : '전체 퇴사 예정자 현황'}
      </p>

      <div className="admin-home-cards">
        <div className="admin-home-card">
          <span className="admin-home-card-label">퇴사 예정자</span>
          <span className="admin-home-card-value">{scopedLeavers.length}명</span>
        </div>
      </div>

      <ul className="admin-home-list">
        {scopedLeavers.map((leaver) => {
          const progress = getProgress(leaver.id)
          return (
            <li key={leaver.id} className="admin-home-list-item">
              <span className="admin-home-list-name">{leaver.name}</span>
              <span className="admin-home-list-dept">{getDepartmentName(leaver.departmentId)}</span>
              <span className="admin-home-list-progress">{progress.percent}%</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
