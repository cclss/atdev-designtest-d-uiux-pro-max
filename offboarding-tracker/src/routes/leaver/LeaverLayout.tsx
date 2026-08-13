import { Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import { useMockData } from '../../store/useMockData'
import { daysUntil } from '../../utils/date'
import './LeaverLayout.css'

/**
 * Leaver-side shell. Structurally independent from AdminLayout (no shared
 * layout component, no sidenav) — a separate route tree per design decision
 * recorded in components/leaver-layout.
 */
export function LeaverLayout() {
  const { session, logout } = useAuth()
  const { leavers } = useMockData()
  const navigate = useNavigate()

  const me = leavers.find((l) => l.username === session?.username)

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="leaver-shell">
      <header className="leaver-topbar">
        <span className="leaver-brand">퇴사 처리 트래커 · 내 진행 상황</span>
        <div className="leaver-topbar-user">
          <span>{session?.displayName}</span>
          {me && <span className="leaver-topbar-dday">D-{daysUntil(me.lastWorkingDay)}</span>}
          <button type="button" className="leaver-logout" onClick={handleLogout}>
            로그아웃
          </button>
        </div>
      </header>
      <main className="leaver-content">
        <Outlet />
      </main>
    </div>
  )
}
