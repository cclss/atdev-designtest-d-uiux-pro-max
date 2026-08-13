import { useEffect, type ReactNode } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { LeaverHomePage } from './LeaverHomePage'
import { AuthProvider } from '../../auth/AuthContext'
import { useAuth } from '../../auth/useAuth'
import { MockDataProvider } from '../../store/MockDataContext'

/** Logs in as the given account before rendering children — mirrors LeaverChecklistPage.test.tsx. */
function LoginAs({ username, children }: { username: string; children: ReactNode }) {
  const { login, session } = useAuth()
  useEffect(() => {
    if (!session) login(username, '1234')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  if (!session) return null
  return <>{children}</>
}

describe('LeaverHomePage', () => {
  it('shows remaining days, overall progress, and a per-category summary with a link to the checklist', async () => {
    render(
      <MemoryRouter initialEntries={['/leaver']}>
        <AuthProvider>
          <MockDataProvider>
            <LoginAs username="user">
              <LeaverHomePage />
            </LoginAs>
          </MockDataProvider>
        </AuthProvider>
      </MemoryRouter>,
    )

    expect(await screen.findByText(/안녕하세요, 김민준님/)).toBeInTheDocument()
    // The percent is wrapped in <strong>, splitting the text across nodes — match on the
    // container's normalized textContent instead of a single text node.
    expect(document.querySelector('.leaver-home-progress')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      '진행률 0% (0/5)',
    )

    for (const category of ['계정 권한', '장비', '출입증', '법인카드', '문서 반납']) {
      expect(screen.getByText(category)).toBeInTheDocument()
    }

    expect(screen.getByRole('link', { name: '내 회수 항목 보기 →' })).toHaveAttribute('href', '/leaver/items')
  })
})
