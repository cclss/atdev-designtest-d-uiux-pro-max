import { useState, type FormEvent } from 'react'
import { useAuth } from '../../auth/useAuth'
import { useMockData } from '../../store/useMockData'
import './LeaverHandoverPage.css'

/**
 * Leaver-side "인수인계 등록" (`/leaver/handover`) — a 무엇을/누구에게/메모 form
 * that calls `addHandoverEntry`, plus a list of this leaver's own past entries
 * below it. Mirrors NewLeaverPage's form shape (labeled fields, inline error,
 * submit button) and LeaverChecklistPage's list shape (leaverId-filtered,
 * newest-relevant grouping) — no new visual pattern introduced.
 */
export function LeaverHandoverPage() {
  const { session } = useAuth()
  const { leavers, handoverEntries, addHandoverEntry } = useMockData()

  const me = leavers.find((l) => l.username === session?.username)

  const [item, setItem] = useState('')
  const [recipient, setRecipient] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)

  if (!me) {
    return <p>연결된 퇴사자 정보를 찾을 수 없습니다. 관리자에게 문의하세요.</p>
  }

  const myEntries = handoverEntries
    .filter((entry) => entry.leaverId === me.id)
    .slice()
    .reverse()

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!item.trim() || !recipient.trim()) {
      setError('무엇을, 누구에게는 필수 입력입니다.')
      return
    }
    setError(null)
    addHandoverEntry({
      leaverId: me!.id,
      item: item.trim(),
      recipient: recipient.trim(),
      note: note.trim(),
    })
    setItem('')
    setRecipient('')
    setNote('')
  }

  return (
    <div>
      <h1 className="leaver-handover-title">인수인계 등록</h1>
      <p className="leaver-handover-desc">무엇을 누구에게 인계하는지 등록하면 아래 목록에 남습니다.</p>

      <form className="leaver-handover-form" onSubmit={handleSubmit}>
        <label className="leaver-handover-form-field">
          <span>무엇을</span>
          <input
            type="text"
            value={item}
            onChange={(e) => setItem(e.target.value)}
            placeholder="예: 진행 중인 프로젝트 문서"
            autoFocus
          />
        </label>

        <label className="leaver-handover-form-field">
          <span>누구에게</span>
          <input
            type="text"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="예: 이서연"
          />
        </label>

        <label className="leaver-handover-form-field">
          <span>메모</span>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} />
        </label>

        {error && (
          <p className="leaver-handover-form-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="leaver-handover-form-submit">
          등록
        </button>
      </form>

      <h2 className="leaver-handover-list-title">등록 내역</h2>
      {myEntries.length === 0 ? (
        <p className="leaver-handover-empty">등록된 인수인계 내역이 없습니다.</p>
      ) : (
        <ul className="leaver-handover-list">
          {myEntries.map((entry) => (
            <li key={entry.id} className="leaver-handover-entry">
              <div className="leaver-handover-entry-main">
                <span className="leaver-handover-entry-item">{entry.item}</span>
                <span className="leaver-handover-entry-recipient">→ {entry.recipient}</span>
              </div>
              {entry.note && <p className="leaver-handover-entry-note">{entry.note}</p>}
              <span className="leaver-handover-entry-date">등록일: {entry.createdAt}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
