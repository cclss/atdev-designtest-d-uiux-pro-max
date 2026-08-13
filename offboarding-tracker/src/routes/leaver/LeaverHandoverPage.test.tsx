import { useEffect, type ReactNode } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { LeaverHandoverPage } from './LeaverHandoverPage'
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

describe('LeaverHandoverPage', () => {
  it('starts with an empty registration list', async () => {
    render(
      <MemoryRouter initialEntries={['/leaver/handover']}>
        <AuthProvider>
          <MockDataProvider>
            <LoginAs username="user">
              <LeaverHandoverPage />
            </LoginAs>
          </MockDataProvider>
        </AuthProvider>
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: '인수인계 등록' })).toBeInTheDocument()
    expect(screen.getByText('등록된 인수인계 내역이 없습니다.')).toBeInTheDocument()
  })

  it('submitting the form adds the entry to the list immediately', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/leaver/handover']}>
        <AuthProvider>
          <MockDataProvider>
            <LoginAs username="user">
              <LeaverHandoverPage />
            </LoginAs>
          </MockDataProvider>
        </AuthProvider>
      </MemoryRouter>,
    )

    await screen.findByRole('heading', { name: '인수인계 등록' })

    await user.type(screen.getByLabelText('무엇을'), '진행 중인 프로젝트 문서')
    await user.type(screen.getByLabelText('누구에게'), '이서연')
    await user.type(screen.getByLabelText('메모'), '이번주까지 확인 부탁드립니다')
    await user.click(screen.getByRole('button', { name: '등록' }))

    expect(screen.queryByText('등록된 인수인계 내역이 없습니다.')).not.toBeInTheDocument()
    expect(screen.getByText('진행 중인 프로젝트 문서')).toBeInTheDocument()
    expect(screen.getByText('→ 이서연')).toBeInTheDocument()
    expect(screen.getByText('이번주까지 확인 부탁드립니다')).toBeInTheDocument()

    // form resets after submit
    expect(screen.getByLabelText('무엇을')).toHaveValue('')
  })

  it('shows a validation error and does not add an entry when required fields are empty', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/leaver/handover']}>
        <AuthProvider>
          <MockDataProvider>
            <LoginAs username="user">
              <LeaverHandoverPage />
            </LoginAs>
          </MockDataProvider>
        </AuthProvider>
      </MemoryRouter>,
    )

    await screen.findByRole('heading', { name: '인수인계 등록' })
    await user.click(screen.getByRole('button', { name: '등록' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('무엇을, 누구에게는 필수 입력입니다.')
    expect(screen.getByText('등록된 인수인계 내역이 없습니다.')).toBeInTheDocument()
  })
})
