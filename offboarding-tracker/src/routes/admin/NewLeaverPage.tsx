import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMockData } from '../../store/useMockData'
import './NewLeaverPage.css'

/**
 * Generates a unique, non-displayed username for a newly-registered leaver.
 * `username` only matters for leaver-side login (out of scope for this
 * grain), but `Leaver` requires it — so it's derived from the current
 * leavers list rather than exposed as a form field.
 */
function generateUsername(existingUsernames: string[]): string {
  let n = existingUsernames.length + 1
  let candidate = `new-leaver-${n}`
  while (existingUsernames.includes(candidate)) {
    n += 1
    candidate = `new-leaver-${n}`
  }
  return candidate
}

/**
 * Admin-side registration form (`/admin/new`): 이름/소속/최종근무일.
 * Submitting calls `addLeaver`, which also seeds the 5-category checklist —
 * the shared MockDataContext state means the new person and their checklist
 * appear in `LeaversListPage` immediately, with no extra wiring needed here.
 */
export function NewLeaverPage() {
  const { departments, leavers, addLeaver } = useMockData()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [departmentId, setDepartmentId] = useState(departments[0]?.id ?? '')
  const [lastWorkingDay, setLastWorkingDay] = useState('')
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!name.trim() || !departmentId || !lastWorkingDay) {
      setError('이름, 소속, 최종근무일을 모두 입력하세요.')
      return
    }
    setError(null)
    addLeaver({
      name: name.trim(),
      username: generateUsername(leavers.map((l) => l.username)),
      departmentId,
      lastWorkingDay,
    })
    navigate('/admin')
  }

  return (
    <div>
      <h1 className="new-leaver-form-title">새 퇴사자 등록</h1>
      <p className="new-leaver-form-desc">
        등록하면 계정 권한/장비/출입증/법인카드/문서 반납 5개 항목의 기본 체크리스트가 함께 생성됩니다.
      </p>

      <form className="new-leaver-form" onSubmit={handleSubmit}>
        <label className="new-leaver-form-field">
          <span>이름</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
        </label>

        <label className="new-leaver-form-field">
          <span>소속</span>
          <select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
            {departments.map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </select>
        </label>

        <label className="new-leaver-form-field">
          <span>최종근무일</span>
          <input
            type="date"
            value={lastWorkingDay}
            onChange={(e) => setLastWorkingDay(e.target.value)}
          />
        </label>

        {error && (
          <p className="new-leaver-form-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="new-leaver-form-submit">
          등록
        </button>
      </form>
    </div>
  )
}
