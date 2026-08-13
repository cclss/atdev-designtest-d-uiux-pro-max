import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth/useAuth'
import { entryPathForRole } from './auth/users'
import { LoginPage } from './routes/LoginPage'
import { ProtectedRoute } from './routes/ProtectedRoute'
import { AdminLayout } from './routes/admin/AdminLayout'
import { LeaversListPage } from './routes/admin/LeaversListPage'
import { LeaverDetailPage } from './routes/admin/LeaverDetailPage'
import { DashboardPage } from './routes/admin/DashboardPage'
import { NewLeaverPage } from './routes/admin/NewLeaverPage'
import { LeaverLayout } from './routes/leaver/LeaverLayout'
import { LeaverHomePage } from './routes/leaver/LeaverHomePage'
import { LeaverChecklistPage } from './routes/leaver/LeaverChecklistPage'
import { LeaverHandoverPage } from './routes/leaver/LeaverHandoverPage'

function RootRedirect() {
  const { session } = useAuth()
  return <Navigate to={session ? entryPathForRole(session.role) : '/login'} replace />
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<LoginPage />} />

      {/* Admin-side tree: hr + manager. Independent from the leaver-side tree below. */}
      <Route element={<ProtectedRoute allow={['hr', 'manager']} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<LeaversListPage />} />
          <Route path="new" element={<NewLeaverPage />} />
          <Route path="leavers/:id" element={<LeaverDetailPage />} />
          <Route path="dashboard" element={<DashboardPage />} />
        </Route>
      </Route>

      {/* Leaver-side tree: leaver only. */}
      <Route element={<ProtectedRoute allow={['leaver']} />}>
        <Route path="/leaver" element={<LeaverLayout />}>
          <Route index element={<LeaverHomePage />} />
          <Route path="items" element={<LeaverChecklistPage />} />
          <Route path="handover" element={<LeaverHandoverPage />} />
        </Route>
      </Route>

      <Route path="*" element={<RootRedirect />} />
    </Routes>
  )
}

export default App
