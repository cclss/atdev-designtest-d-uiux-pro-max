import { useEffect, type ReactNode } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { LeaverLayout } from './LeaverLayout'
import { LeaverHomePage } from './LeaverHomePage'
import { LeaverChecklistPage } from './LeaverChecklistPage'
import { LeaverHandoverPage } from './LeaverHandoverPage'
import { AuthProvider } from '../../auth/AuthContext'
import { useAuth } from '../../auth/useAuth'
import { MockDataProvider } from '../../store/MockDataContext'

/** Logs in as the given account before rendering children — mirrors admin/AdminLayout.test.tsx. */
function LoginAs({ username, children }: { username: string; children: ReactNode }) {
  const { login, session } = useAuth()
  useEffect(() => {
    if (!session) login(username, '1234')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  if (!session) return null
  return <>{children}</>
}

describe('LeaverLayout navigation', () => {
  it('has a "내 회수 항목" link that routes to the checklist page, and back via "내 진행 상황"', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/leaver']}>
        <AuthProvider>
          <MockDataProvider>
            <LoginAs username="user">
              <Routes>
                <Route path="/leaver" element={<LeaverLayout />}>
                  <Route index element={<LeaverHomePage />} />
                  <Route path="items" element={<LeaverChecklistPage />} />
                  <Route path="handover" element={<LeaverHandoverPage />} />
                </Route>
              </Routes>
            </LoginAs>
          </MockDataProvider>
        </AuthProvider>
      </MemoryRouter>,
    )

    await screen.findByText(/안녕하세요, /)

    await user.click(screen.getByRole('link', { name: '내 회수 항목' }))
    expect(await screen.findByRole('heading', { name: '내 회수 항목' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: '내 진행 상황' }))
    expect(await screen.findByText(/안녕하세요, /)).toBeInTheDocument()
  })

  it('has a "인수인계 등록" link that routes to the handover page, and back via "내 진행 상황"', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/leaver']}>
        <AuthProvider>
          <MockDataProvider>
            <LoginAs username="user">
              <Routes>
                <Route path="/leaver" element={<LeaverLayout />}>
                  <Route index element={<LeaverHomePage />} />
                  <Route path="items" element={<LeaverChecklistPage />} />
                  <Route path="handover" element={<LeaverHandoverPage />} />
                </Route>
              </Routes>
            </LoginAs>
          </MockDataProvider>
        </AuthProvider>
      </MemoryRouter>,
    )

    await screen.findByText(/안녕하세요, /)

    await user.click(screen.getByRole('link', { name: '인수인계 등록' }))
    expect(await screen.findByRole('heading', { name: '인수인계 등록' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: '내 진행 상황' }))
    expect(await screen.findByText(/안녕하세요, /)).toBeInTheDocument()
  })
})
