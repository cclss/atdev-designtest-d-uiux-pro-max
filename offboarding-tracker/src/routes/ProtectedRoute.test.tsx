import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { MemoryRouter, useNavigate } from 'react-router-dom'
import App from '../App'
import { AuthProvider } from '../auth/AuthContext'
import { MockDataProvider } from '../store/MockDataContext'

/**
 * A test-only trigger that performs a client-side navigation to `path` when
 * clicked. Used to simulate "the user is on this URL" without going through
 * an in-app link — the same location-matching code in ProtectedRoute runs
 * either way, so this exercises the identical guard logic a direct address-bar
 * visit to a cross-role/unauthenticated route would (memory-only sessions in
 * this app mean an actual full-page reload would also just start unauthenticated,
 * per src/auth/AuthContext.tsx).
 */
function GoTo({ path }: { path: string }) {
  const navigate = useNavigate()
  return (
    <button type="button" onClick={() => navigate(path)}>
      go-to:{path}
    </button>
  )
}

function renderAppAt(startPath: string) {
  return render(
    <MemoryRouter initialEntries={[startPath]}>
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

describe('ProtectedRoute — unauthenticated direct access', () => {
  it('redirects a direct /admin visit with no session to /login', async () => {
    renderAppAt('/admin')
    expect(await screen.findByLabelText('아이디')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: '퇴사 예정자 목록' })).not.toBeInTheDocument()
  })

  it('redirects a direct /admin/dashboard visit with no session to /login', async () => {
    renderAppAt('/admin/dashboard')
    expect(await screen.findByLabelText('아이디')).toBeInTheDocument()
  })

  it('redirects a direct /leaver visit with no session to /login', async () => {
    renderAppAt('/leaver')
    expect(await screen.findByLabelText('아이디')).toBeInTheDocument()
    expect(screen.queryByText(/안녕하세요, /)).not.toBeInTheDocument()
  })

  it('redirects a direct /leaver/items visit with no session to /login', async () => {
    renderAppAt('/leaver/items')
    expect(await screen.findByLabelText('아이디')).toBeInTheDocument()
  })
})

describe('ProtectedRoute — role-cross direct access', () => {
  it('sends a leaver session that navigates to /admin back to /leaver', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/login']}>
        <AuthProvider>
          <MockDataProvider>
            <GoTo path="/admin" />
            <App />
          </MockDataProvider>
        </AuthProvider>
      </MemoryRouter>,
    )

    await login(user, 'user', '1234')
    await screen.findByText(/안녕하세요, /)

    await user.click(screen.getByRole('button', { name: 'go-to:/admin' }))

    expect(await screen.findByText(/안녕하세요, /)).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: '퇴사 예정자 목록' })).not.toBeInTheDocument()
  })

  it('sends an hr session that navigates to /leaver back to /admin', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/login']}>
        <AuthProvider>
          <MockDataProvider>
            <GoTo path="/leaver" />
            <App />
          </MockDataProvider>
        </AuthProvider>
      </MemoryRouter>,
    )

    await login(user, 'admin', '1234')
    await screen.findByRole('heading', { name: '퇴사 예정자 목록' })

    await user.click(screen.getByRole('button', { name: 'go-to:/leaver' }))

    expect(await screen.findByRole('heading', { name: '퇴사 예정자 목록' })).toBeInTheDocument()
    expect(screen.queryByText(/안녕하세요, /)).not.toBeInTheDocument()
  })

  it('sends a manager session that navigates to /leaver back to /admin', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/login']}>
        <AuthProvider>
          <MockDataProvider>
            <GoTo path="/leaver" />
            <App />
          </MockDataProvider>
        </AuthProvider>
      </MemoryRouter>,
    )

    await login(user, 'manager', '1234')
    await screen.findByRole('heading', { name: '퇴사 예정자 목록' })

    await user.click(screen.getByRole('button', { name: 'go-to:/leaver' }))

    expect(await screen.findByRole('heading', { name: '퇴사 예정자 목록' })).toBeInTheDocument()
  })
})
