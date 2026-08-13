import { useEffect, type ReactNode } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AdminLayout } from './AdminLayout'
import { LeaversListPage } from './LeaversListPage'
import { DashboardPage } from './DashboardPage'
import { AuthProvider } from '../../auth/AuthContext'
import { useAuth } from '../../auth/useAuth'
import { MockDataProvider } from '../../store/MockDataContext'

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

describe('AdminLayout navigation', () => {
  it('has a "현황" link that routes to the dashboard, and back via "목록"', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <AuthProvider>
          <MockDataProvider>
            <LoginAs username="admin">
              <Routes>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<LeaversListPage />} />
                  <Route path="dashboard" element={<DashboardPage />} />
                </Route>
              </Routes>
            </LoginAs>
          </MockDataProvider>
        </AuthProvider>
      </MemoryRouter>,
    )

    await screen.findByRole('heading', { name: '퇴사 예정자 목록' })

    await user.click(screen.getByRole('link', { name: '현황' }))
    expect(await screen.findByRole('heading', { name: '전체 현황' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: '목록' }))
    expect(await screen.findByRole('heading', { name: '퇴사 예정자 목록' })).toBeInTheDocument()
  })
})
