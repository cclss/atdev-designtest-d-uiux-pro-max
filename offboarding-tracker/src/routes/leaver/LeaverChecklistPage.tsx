import { useAuth } from '../../auth/useAuth'
import { useMockData } from '../../store/useMockData'
import { CHECKLIST_CATEGORIES, CHECKLIST_CATEGORY_LABELS } from '../../types/domain'
import './LeaverChecklistPage.css'

/**
 * Leaver-side "내 회수 항목 목록" — the leaver's own checklist, grouped into
 * the same 5 categories the admin side uses, with a completion checkbox that
 * calls the shared `toggleChecklistItem` directly (components/leaver-checklist-page).
 * Because it writes through the same MockDataContext state as
 * admin/LeaverDetailPage, a check here is immediately visible in the admin
 * side's detail/list progress within the same session — no extra wiring.
 */
export function LeaverChecklistPage() {
  const { session } = useAuth()
  const { leavers, checklistItems, toggleChecklistItem, getProgress } = useMockData()

  const me = leavers.find((l) => l.username === session?.username)

  if (!me) {
    return <p>연결된 퇴사자 정보를 찾을 수 없습니다. 관리자에게 문의하세요.</p>
  }

  const progress = getProgress(me.id)
  const items = checklistItems.filter((item) => item.leaverId === me.id)

  return (
    <div>
      <h1 className="leaver-checklist-title">내 회수 항목</h1>
      <p className="leaver-checklist-progress">
        진행률 <strong>{progress.percent}%</strong> ({progress.completedItems}/{progress.totalItems})
      </p>

      <div className="leaver-checklist">
        {CHECKLIST_CATEGORIES.map((category) => {
          const categoryItems = items.filter((item) => item.category === category)
          return (
            <section key={category} className="leaver-checklist-category">
              <h2 className="leaver-checklist-category-title">{CHECKLIST_CATEGORY_LABELS[category]}</h2>
              {categoryItems.length === 0 ? (
                <p className="leaver-checklist-empty">등록된 항목이 없습니다.</p>
              ) : (
                <ul className="leaver-checklist-items">
                  {categoryItems.map((item) => (
                    <li key={item.id} className="leaver-checklist-item">
                      <label className="leaver-checklist-item-label">
                        <input
                          type="checkbox"
                          checked={item.done}
                          onChange={() => toggleChecklistItem(item.id)}
                          aria-label={`${item.title} 완료`}
                        />
                        <span className="leaver-checklist-item-title">{item.title}</span>
                      </label>
                      <span className="leaver-checklist-item-assignee">담당자: {item.assignee}</span>
                      <span className="leaver-checklist-item-due">기한: {item.dueDate}</span>
                      {item.done && item.completedAt ? (
                        <span className="leaver-checklist-item-completed">완료일: {item.completedAt}</span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}
