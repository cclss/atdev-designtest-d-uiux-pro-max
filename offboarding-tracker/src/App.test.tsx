import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import App from './App'
import { AuthProvider } from './auth/AuthContext'
import { MockDataProvider } from './store/MockDataContext'

function renderApp() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <AuthProvider>
        <MockDataProvider>
          <App />
        </MockDataProvider>
      </AuthProvider>
    </MemoryRouter>,
  )
}

async function login(user: ReturnType<typeof userEvent.setup>, username: string, password: string) {
  await user.clear(screen.getByLabelText('아이디'))
  await user.type(screen.getByLabelText('아이디'), username)
  await user.clear(screen.getByLabelText('비밀번호'))
  await user.type(screen.getByLabelText('비밀번호'), password)
  await user.click(screen.getByRole('button', { name: '로그인' }))
}

describe('login → role entry → logout → re-login', () => {
  it('admin/1234 lands on the admin entry point', async () => {
    const user = userEvent.setup()
    renderApp()
    await login(user, 'admin', '1234')
    await waitFor(() => expect(screen.getByRole('heading', { name: '퇴사 예정자 목록' })).toBeInTheDocument())
    expect(screen.getByText('전체 퇴사 예정자 목록')).toBeInTheDocument()
  })

  it('manager/1234 lands on the admin entry point, scoped to their department', async () => {
    const user = userEvent.setup()
    renderApp()
    await login(user, 'manager', '1234')
    await waitFor(() => expect(screen.getByRole('heading', { name: '퇴사 예정자 목록' })).toBeInTheDocument())
    expect(screen.getByText('개발팀 소속 퇴사 예정자 목록')).toBeInTheDocument()
  })

  it('user/1234 lands on the leaver entry point', async () => {
    const user = userEvent.setup()
    renderApp()
    await login(user, 'user', '1234')
    await waitFor(() => expect(screen.getByText(/안녕하세요, /)).toBeInTheDocument())
  })

  it('bad credentials show an error and stay on /login', async () => {
    const user = userEvent.setup()
    renderApp()
    await login(user, 'admin', 'wrong-password')
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('아이디 또는 비밀번호가 올바르지 않습니다.'))
    expect(screen.getByLabelText('아이디')).toBeInTheDocument()
  })

  it('logout returns to /login, and a different account can log back in cleanly', async () => {
    const user = userEvent.setup()
    renderApp()

    await login(user, 'admin', '1234')
    await waitFor(() => expect(screen.getByRole('heading', { name: '퇴사 예정자 목록' })).toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: '로그아웃' }))
    await waitFor(() => expect(screen.getByLabelText('아이디')).toBeInTheDocument())

    // Re-login as a different account (different role/side) and confirm the correct side renders.
    await login(user, 'user', '1234')
    await waitFor(() => expect(screen.getByText(/안녕하세요, /)).toBeInTheDocument())
    expect(screen.queryByRole('heading', { name: '퇴사 예정자 목록' })).not.toBeInTheDocument()
  })
})
