import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import './AdminLayout.css'

const ROLE_LABEL: Record<string, string> = {
  hr: '인사 담당',
  manager: '부서장',
}

/**
 * Admin-side shell (hr + manager). Structurally independent from LeaverLayout —
 * this is a separate component tree, not a conditional variant of one shared layout.
 */
export function AdminLayout() {
  const { session, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <span className="admin-brand">퇴사 처리 트래커 · 관리자</span>
        <div className="admin-topbar-user">
          <span>
            {session?.displayName}
            {session ? ` (${ROLE_LABEL[session.role] ?? session.role})` : ''}
          </span>
          <button type="button" className="admin-logout" onClick={handleLogout}>
            로그아웃
          </button>
        </div>
      </header>
      <div className="admin-body">
        <nav className="admin-sidenav">
          <NavLink to="/admin" end className={({ isActive }) => (isActive ? 'active' : undefined)}>
            목록
          </NavLink>
          <NavLink to="/admin/dashboard" className={({ isActive }) => (isActive ? 'active' : undefined)}>
            현황
          </NavLink>
        </nav>
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
