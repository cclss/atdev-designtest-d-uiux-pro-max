import { useEffect, type ReactNode } from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { LeaversListPage } from './LeaversListPage'
import { AuthProvider } from '../../auth/AuthContext'
import { useAuth } from '../../auth/useAuth'
import { MockDataProvider } from '../../store/MockDataContext'

/** Logs in as the given account before rendering children — avoids duplicating LoginPage flow in every test. */
function LoginAs({ username, children }: { username: string; children: ReactNode }) {
  const { login, session } = useAuth()
  useEffect(() => {
    if (!session) login(username, '1234')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  if (!session) return null
  return <>{children}</>
}

function renderAsRole(username: string) {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <MockDataProvider>
          <LoginAs username={username}>
            <LeaversListPage />
          </LoginAs>
        </MockDataProvider>
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('LeaversListPage', () => {
  it('renders all leavers (hr role) with name/dept/last-working-day/progress/status columns', async () => {
    renderAsRole('admin')
    expect(await screen.findByRole('heading', { name: '퇴사 예정자 목록' })).toBeInTheDocument()

    const rows = screen.getAllByRole('row')
    // header row + 3 seeded leavers
    expect(rows).toHaveLength(4)

    const kimRow = rows.find((row) => within(row).queryByText('김민준'))
    expect(kimRow).toBeDefined()
    expect(within(kimRow!).getByText('개발팀')).toBeInTheDocument()
    expect(within(kimRow!).getByText('2026-08-31')).toBeInTheDocument()
    expect(within(kimRow!).getByText('0%')).toBeInTheDocument()
    expect(within(kimRow!).getByText('진행중')).toBeInTheDocument()
    expect(within(kimRow!).getByText('승인 대기')).toBeInTheDocument()

    const leeRow = rows.find((row) => within(row).queryByText('이서연'))
    expect(within(leeRow!).getByText('60%')).toBeInTheDocument()
    expect(within(leeRow!).getByText('승인 완료')).toBeInTheDocument()
  })

  it('scopes the list to the manager department', async () => {
    renderAsRole('manager')
    expect(await screen.findByText('개발팀 소속 퇴사 예정자 목록')).toBeInTheDocument()
    expect(screen.getByText('김민준')).toBeInTheDocument()
    expect(screen.queryByText('이서연')).not.toBeInTheDocument()
    expect(screen.queryByText('박도윤')).not.toBeInTheDocument()
  })

  it('filters by name/department search text', async () => {
    const user = userEvent.setup()
    renderAsRole('admin')
    await screen.findByRole('heading', { name: '퇴사 예정자 목록' })

    await user.type(screen.getByLabelText('이름 또는 소속 검색'), '이서연')
    expect(screen.getByText('이서연')).toBeInTheDocument()
    expect(screen.queryByText('김민준')).not.toBeInTheDocument()
    expect(screen.queryByText('박도윤')).not.toBeInTheDocument()

    await user.clear(screen.getByLabelText('이름 또는 소속 검색'))
    await user.type(screen.getByLabelText('이름 또는 소속 검색'), '영업팀')
    expect(screen.getByText('이서연')).toBeInTheDocument()
    expect(screen.queryByText('김민준')).not.toBeInTheDocument()
  })

  it('filters by status', async () => {
    const user = userEvent.setup()
    renderAsRole('admin')
    await screen.findByRole('heading', { name: '퇴사 예정자 목록' })

    // leaver-2 (이서연) is seeded with 3/5 items done → in_progress, not delayed/completed.
    await user.selectOptions(screen.getByLabelText('상태 필터'), 'in_progress')
    expect(screen.getByText('김민준')).toBeInTheDocument()
    expect(screen.getByText('이서연')).toBeInTheDocument()
    expect(screen.getByText('박도윤')).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('상태 필터'), 'completed')
    expect(screen.getByText('조건에 맞는 퇴사 예정자가 없습니다.')).toBeInTheDocument()
  })

  it('shows an empty state when search + filter combination has no matches', async () => {
    const user = userEvent.setup()
    renderAsRole('admin')
    await screen.findByRole('heading', { name: '퇴사 예정자 목록' })

    await user.type(screen.getByLabelText('이름 또는 소속 검색'), '존재하지않음')
    expect(screen.getByText('조건에 맞는 퇴사 예정자가 없습니다.')).toBeInTheDocument()
  })

  it('navigates to the leaver detail route when a row is clicked', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <AuthProvider>
          <MockDataProvider>
            <LoginAs username="admin">
              <Routes>
                <Route path="/admin" element={<LeaversListPage />} />
                <Route path="/admin/leavers/:id" element={<p>상세: leaver-1</p>} />
              </Routes>
            </LoginAs>
          </MockDataProvider>
        </AuthProvider>
      </MemoryRouter>,
    )
    await screen.findByRole('heading', { name: '퇴사 예정자 목록' })

    await user.click(screen.getByRole('row', { name: '김민준 상세 보기' }))
    expect(await screen.findByText('상세: leaver-1')).toBeInTheDocument()
  })

  it('navigates to the new-leaver registration route when the button is clicked', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <AuthProvider>
          <MockDataProvider>
            <LoginAs username="admin">
              <Routes>
                <Route path="/admin" element={<LeaversListPage />} />
                <Route path="/admin/new" element={<p>새 퇴사자 등록 화면</p>} />
              </Routes>
            </LoginAs>
          </MockDataProvider>
        </AuthProvider>
      </MemoryRouter>,
    )
    await screen.findByRole('heading', { name: '퇴사 예정자 목록' })

    await user.click(screen.getByRole('button', { name: '새 퇴사자 등록' }))
    expect(await screen.findByText('새 퇴사자 등록 화면')).toBeInTheDocument()
  })
})
