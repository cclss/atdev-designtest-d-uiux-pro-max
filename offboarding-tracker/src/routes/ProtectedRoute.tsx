import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import type { Role } from '../types/domain'
import { entryPathForRole } from '../auth/users'

/** Gate a route subtree behind login + role membership. */
export function ProtectedRoute({ allow }: { allow: Role[] }) {
  const { session } = useAuth()

  if (!session) {
    return <Navigate to="/login" replace />
  }

  if (!allow.includes(session.role)) {
    // Logged in, but on the wrong side (e.g. a leaver hitting /admin) —
    // send them to where they actually belong instead of showing an error.
    return <Navigate to={entryPathForRole(session.role)} replace />
  }

  return <Outlet />
}
