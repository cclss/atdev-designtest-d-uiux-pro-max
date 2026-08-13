import { useEffect, type ReactNode } from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { LeaverDetailPage } from './LeaverDetailPage'
import { LeaversListPage } from './LeaversListPage'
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

function renderDetail(leaverId: string, username = 'admin') {
  return render(
    <MemoryRouter initialEntries={[`/admin/leavers/${leaverId}`]}>
      <AuthProvider>
        <MockDataProvider>
          <LoginAs username={username}>
            <Routes>
              <Route path="/admin/leavers/:id" element={<LeaverDetailPage />} />
            </Routes>
          </LoginAs>
        </MockDataProvider>
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('LeaverDetailPage', () => {
  it('renders the 5 checklist categories with assignee/due date per item', async () => {
    renderDetail('leaver-1')
    expect(await screen.findByRole('heading', { name: '김민준' })).toBeInTheDocument()
    expect(screen.getByText('개발팀')).toBeInTheDocument()
    expect(screen.getByText('2026-08-31')).toBeInTheDocument()
    expect(screen.getByText('진행률 0% (0/5)')).toBeInTheDocument()

    for (const category of ['계정 권한', '장비', '출입증', '법인카드', '문서 반납']) {
      expect(screen.getByRole('heading', { name: category })).toBeInTheDocument()
    }

    const accountSection = screen.getByRole('heading', { name: '계정 권한' }).closest('section')!
    expect(within(accountSection).getByText('담당자: IT팀')).toBeInTheDocument()
    expect(within(accountSection).getByText('기한: 2026-08-31')).toBeInTheDocument()
    expect(within(accountSection).getByRole('checkbox', { name: '계정 권한 회수 완료' })).not.toBeChecked()
  })

  it('shows an already-checked item as checked, reflecting shared store state', async () => {
    // leaver-2 (이서연) is seeded with the first 3 items done.
    renderDetail('leaver-2')
    expect(await screen.findByRole('heading', { name: '이서연' })).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: '계정 권한 회수 완료' })).toBeChecked()
  })

  it('shows a not-found message for an unknown id', async () => {
    renderDetail('does-not-exist')
    expect(await screen.findByText('해당 퇴사 예정자를 찾을 수 없습니다.')).toBeInTheDocument()
  })

  it('hr can view the approval badge but has no approve button', async () => {
    // leaver-1 (김민준) is seeded with managerApproved: false.
    renderDetail('leaver-1', 'admin')
    expect(await screen.findByText('부서장 승인 대기')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '부서장 승인' })).not.toBeInTheDocument()
  })

  it('shows the already-approved badge with approval date and no button', async () => {
    // leaver-2 (이서연) is seeded with managerApproved: true / managerApprovedAt: 2026-08-05.
    renderDetail('leaver-2', 'admin')
    expect(await screen.findByText('부서장 승인 완료')).toBeInTheDocument()
    expect(screen.getByText('승인일: 2026-08-05')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '부서장 승인' })).not.toBeInTheDocument()
  })

  it('manager can click the approve button, updating this page and the leavers list in the same session', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/admin/leavers/leaver-1']}>
        <AuthProvider>
          <MockDataProvider>
            <LoginAs username="manager">
              <>
                <LeaversListPage />
                <Routes>
                  <Route path="/admin/leavers/:id" element={<LeaverDetailPage />} />
                </Routes>
              </>
            </LoginAs>
          </MockDataProvider>
        </AuthProvider>
      </MemoryRouter>,
    )

    await screen.findByRole('heading', { name: '김민준' })
    const kimRow = screen.getAllByRole('row').find((row) => within(row).queryByText('김민준'))!
    expect(within(kimRow).getByText('승인 대기')).toBeInTheDocument()
    expect(screen.getByText('부서장 승인 대기')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '부서장 승인' }))

    expect(screen.getByText('부서장 승인 완료')).toBeInTheDocument()
    expect(within(kimRow).getByText('승인 완료')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '부서장 승인' })).not.toBeInTheDocument()
  })

  it('toggling a checklist item updates this page and the leavers list in the same session', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/admin/leavers/leaver-1']}>
        <AuthProvider>
          <MockDataProvider>
            <LoginAs username="admin">
              <>
                <LeaversListPage />
                <Routes>
                  <Route path="/admin/leavers/:id" element={<LeaverDetailPage />} />
                </Routes>
              </>
            </LoginAs>
          </MockDataProvider>
        </AuthProvider>
      </MemoryRouter>,
    )

    await screen.findByRole('heading', { name: '김민준' })
    const kimRow = screen.getAllByRole('row').find((row) => within(row).queryByText('김민준'))!
    expect(within(kimRow).getByText('0%')).toBeInTheDocument()

    await user.click(screen.getByRole('checkbox', { name: '계정 권한 회수 완료' }))

    expect(screen.getByText('진행률 20% (1/5)')).toBeInTheDocument()
    expect(within(kimRow).getByText('20%')).toBeInTheDocument()
  })
})
