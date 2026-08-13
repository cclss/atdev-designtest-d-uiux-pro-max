import { useEffect, type ReactNode } from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { LeaverChecklistPage } from './LeaverChecklistPage'
import { LeaversListPage } from '../admin/LeaversListPage'
import { AuthProvider } from '../../auth/AuthContext'
import { useAuth } from '../../auth/useAuth'
import { MockDataProvider } from '../../store/MockDataContext'

/** Logs in as the given account before rendering children — mirrors admin/LeaverDetailPage.test.tsx. */
function LoginAs({ username, children }: { username: string; children: ReactNode }) {
  const { login, session } = useAuth()
  useEffect(() => {
    if (!session) login(username, '1234')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  if (!session) return null
  return <>{children}</>
}

describe('LeaverChecklistPage', () => {
  it('renders the 5 checklist categories with assignee/due date for the logged-in leaver', async () => {
    render(
      <MemoryRouter initialEntries={['/leaver/items']}>
        <AuthProvider>
          <MockDataProvider>
            <LoginAs username="user">
              <LeaverChecklistPage />
            </LoginAs>
          </MockDataProvider>
        </AuthProvider>
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: '내 회수 항목' })).toBeInTheDocument()
    // The percent is wrapped in <strong>, splitting the text across nodes — match on the
    // container's normalized textContent instead of a single text node.
    expect(document.querySelector('.leaver-checklist-progress')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      '진행률 0% (0/5)',
    )

    for (const category of ['계정 권한', '장비', '출입증', '법인카드', '문서 반납']) {
      expect(screen.getByRole('heading', { name: category })).toBeInTheDocument()
    }

    const accountSection = screen.getByRole('heading', { name: '계정 권한' }).closest('section')!
    expect(within(accountSection).getByText('담당자: IT팀')).toBeInTheDocument()
    expect(within(accountSection).getByRole('checkbox', { name: '계정 권한 회수 완료' })).not.toBeChecked()
  })

  it('toggling a checklist item updates this page and the admin-side list in the same session', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/leaver/items']}>
        <AuthProvider>
          <MockDataProvider>
            <LoginAs username="user">
              <>
                <LeaverChecklistPage />
                <LeaversListPage />
              </>
            </LoginAs>
          </MockDataProvider>
        </AuthProvider>
      </MemoryRouter>,
    )

    await screen.findByRole('heading', { name: '내 회수 항목' })
    const kimRow = screen.getAllByRole('row').find((row) => within(row).queryByText('김민준'))!
    expect(within(kimRow).getByText('0%')).toBeInTheDocument()

    await user.click(screen.getByRole('checkbox', { name: '계정 권한 회수 완료' }))

    expect(document.querySelector('.leaver-checklist-progress')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      '진행률 20% (1/5)',
    )
    expect(within(kimRow).getByText('20%')).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: '계정 권한 회수 완료' })).toBeChecked()
  })
})
