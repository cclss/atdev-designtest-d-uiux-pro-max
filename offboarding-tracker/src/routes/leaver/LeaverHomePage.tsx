import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import { useMockData } from '../../store/useMockData'
import { CHECKLIST_CATEGORIES, CHECKLIST_CATEGORY_LABELS } from '../../types/domain'
import { daysUntil } from '../../utils/date'
import './LeaverHomePage.css'

/**
 * Leaver-side entry point: "내 진행 상황" — remaining days until the last
 * working day, overall progress, and a per-category summary (완료/전체) so
 * the leaver can see at a glance which category still needs attention
 * before jumping into the full checklist at /leaver/items.
 */
export function LeaverHomePage() {
  const { session } = useAuth()
  const { leavers, checklistItems, getProgress } = useMockData()

  const me = leavers.find((l) => l.username === session?.username)

  if (!me) {
    return <p>연결된 퇴사자 정보를 찾을 수 없습니다. 관리자에게 문의하세요.</p>
  }

  const progress = getProgress(me.id)
  const myItems = checklistItems.filter((item) => item.leaverId === me.id)

  return (
    <div>
      <h1 className="leaver-home-title">안녕하세요, {me.name}님</h1>
      <p className="leaver-home-desc">
        마지막 근무일 {me.lastWorkingDay}까지 {daysUntil(me.lastWorkingDay)}일 남았습니다.
      </p>

      <div className="leaver-home-progress">
        진행률 <strong>{progress.percent}%</strong> ({progress.completedItems}/{progress.totalItems})
      </div>

      <ul className="leaver-home-summary">
        {CHECKLIST_CATEGORIES.map((category) => {
          const categoryItems = myItems.filter((item) => item.category === category)
          const completed = categoryItems.filter((item) => item.done).length
          return (
            <li key={category} className="leaver-home-summary-item">
              <span className="leaver-home-summary-label">{CHECKLIST_CATEGORY_LABELS[category]}</span>
              <span className="leaver-home-summary-count">
                {completed}/{categoryItems.length}
              </span>
            </li>
          )
        })}
      </ul>

      <Link to="/leaver/items" className="leaver-home-checklist-link">
        내 회수 항목 보기 →
      </Link>
    </div>
  )
}
