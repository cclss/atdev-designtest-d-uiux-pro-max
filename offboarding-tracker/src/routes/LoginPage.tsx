import { useState, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { entryPathForRole } from '../auth/users'
import './LoginPage.css'

export function LoginPage() {
  const { session, login } = useAuth()
  const location = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  // Already logged in (e.g. navigated back to /login manually) — go straight to their side.
  if (session) {
    const redirectTo = (location.state as { from?: string } | null)?.from
    return <Navigate to={redirectTo ?? entryPathForRole(session.role)} replace />
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const ok = login(username.trim(), password)
    if (!ok) {
      setError('아이디 또는 비밀번호가 올바르지 않습니다.')
      return
    }
    setError(null)
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1 className="login-title">퇴사 처리 트래커</h1>
        <p className="login-subtitle">계정으로 로그인하세요</p>

        <label className="login-field">
          <span>아이디</span>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            autoFocus
          />
        </label>

        <label className="login-field">
          <span>비밀번호</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </label>

        {error && (
          <p className="login-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="login-submit">
          로그인
        </button>
      </form>
    </div>
  )
}
