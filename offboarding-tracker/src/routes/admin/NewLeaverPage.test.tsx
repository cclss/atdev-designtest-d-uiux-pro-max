import { useEffect, type ReactNode } from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { NewLeaverPage } from './NewLeaverPage'
import { LeaversListPage } from './LeaversListPage'
import { LeaverDetailPage } from './LeaverDetailPage'
import { AuthProvider } from '../../auth/AuthContext'
import { useAuth } from '../../auth/useAuth'
import { MockDataProvider } from '../../store/MockDataContext'

/** Logs in as the given account before rendering children — mirrors LeaversListPage.test.tsx. */
function LoginAs({ username, children }: { username: string; children: ReactNode }) {
  const { login, session } = useAuth()
  useEffect(() => {
    if (!session) login(username, '1234')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  if (!session) return null
  return <>{children}</>
}

function renderApp() {
  return render(
    <MemoryRouter initialEntries={['/admin/new']}>
      <AuthProvider>
        <MockDataProvider>
          <LoginAs username="admin">
            <Routes>
              <Route path="/admin" element={<LeaversListPage />} />
              <Route path="/admin/new" element={<NewLeaverPage />} />
              <Route path="/admin/leavers/:id" element={<LeaverDetailPage />} />
            </Routes>
          </LoginAs>
        </MockDataProvider>
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('NewLeaverPage', () => {
  it('renders name/department/last-working-day fields', async () => {
    renderApp()
    expect(await screen.findByRole('heading', { name: '새 퇴사자 등록' })).toBeInTheDocument()
    expect(screen.getByLabelText('이름')).toBeInTheDocument()
    expect(screen.getByLabelText('소속')).toBeInTheDocument()
    expect(screen.getByLabelText('최종근무일')).toBeInTheDocument()
  })

  it('shows a validation error when required fields are missing', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findByRole('heading', { name: '새 퇴사자 등록' })

    await user.click(screen.getByRole('button', { name: '등록' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      '이름, 소속, 최종근무일을 모두 입력하세요.',
    )
  })

  it('registering a new leaver seeds the 5-category checklist and shows up in the list immediately', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findByRole('heading', { name: '새 퇴사자 등록' })

    await user.type(screen.getByLabelText('이름'), '최지우')
    await user.selectOptions(screen.getByLabelText('소속'), '디자인팀')
    await user.type(screen.getByLabelText('최종근무일'), '2026-09-30')
    await user.click(screen.getByRole('button', { name: '등록' }))

    // Registration navigates back to the list, and the new person is there.
    expect(await screen.findByRole('heading', { name: '퇴사 예정자 목록' })).toBeInTheDocument()
    const rows = screen.getAllByRole('row')
    const newRow = rows.find((row) => within(row).queryByText('최지우'))
    expect(newRow).toBeDefined()
    expect(within(newRow!).getByText('디자인팀')).toBeInTheDocument()
    expect(within(newRow!).getByText('2026-09-30')).toBeInTheDocument()
    expect(within(newRow!).getByText('0%')).toBeInTheDocument()

    // The 5-category checklist was seeded — confirm on the detail page.
    await user.click(newRow!)
    expect(await screen.findByRole('heading', { name: '최지우' })).toBeInTheDocument()
    expect(screen.getByText('진행률 0% (0/5)')).toBeInTheDocument()
    for (const category of ['계정 권한', '장비', '출입증', '법인카드', '문서 반납']) {
      expect(screen.getByRole('heading', { name: category })).toBeInTheDocument()
    }
  })
})
