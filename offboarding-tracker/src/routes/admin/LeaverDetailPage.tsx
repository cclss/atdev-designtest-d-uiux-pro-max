import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import { useMockData } from '../../store/useMockData'
import { CHECKLIST_CATEGORIES, CHECKLIST_CATEGORY_LABELS, type LeaverStatus } from '../../types/domain'
import './LeaverDetailPage.css'

const STATUS_LABEL: Record<LeaverStatus, string> = {
  in_progress: '진행중',
  delayed: '지연',
  completed: '완료',
}

/**
 * Admin-side detail route: one leaver's full checklist (5 categories),
 * per-item assignee/due date, and a completion checkbox that calls
 * `toggleChecklistItem` directly — the shared MockDataContext state means
 * the list page's progress/status columns reflect the toggle immediately.
 *
 * Also carries the manager-approval action: only the 'manager' role can
 * click the approve button (`approveByManager`); 'hr' sees the same badge
 * read-only. The approval state lives on `Leaver` in MockDataContext, so
 * `LeaversListPage` reflects it in the same session without extra wiring.
 */
export function LeaverDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { session } = useAuth()
  const { leavers, checklistItems, toggleChecklistItem, approveByManager, getProgress, getDepartmentName } =
    useMockData()

  const leaver = leavers.find((l) => l.id === id)

  if (!leaver) {
    return (
      <div>
        <Link to="/admin" className="leaver-detail-back">
          ← 목록으로
        </Link>
        <p className="leaver-detail-not-found">해당 퇴사 예정자를 찾을 수 없습니다.</p>
      </div>
    )
  }

  const progress = getProgress(leaver.id)
  const items = checklistItems.filter((item) => item.leaverId === leaver.id)

  return (
    <div>
      <Link to="/admin" className="leaver-detail-back">
        ← 목록으로
      </Link>

      <div className="leaver-detail-header">
        <h1 className="leaver-detail-title">{leaver.name}</h1>
        <dl className="leaver-detail-meta">
          <div>
            <dt>소속</dt>
            <dd>{getDepartmentName(leaver.departmentId)}</dd>
          </div>
          <div>
            <dt>마지막 근무일</dt>
            <dd>{leaver.lastWorkingDay}</dd>
          </div>
        </dl>
        <div className="leaver-detail-progress">
          <span className={`leaver-detail-status leaver-detail-status-${progress.status}`}>
            {STATUS_LABEL[progress.status]}
          </span>
          <span className="leaver-detail-progress-text">
            진행률 {progress.percent}% ({progress.completedItems}/{progress.totalItems})
          </span>
        </div>

        <div className="leaver-detail-approval">
          <span
            className={`leaver-detail-approval-badge leaver-detail-approval-badge-${
              leaver.managerApproved ? 'approved' : 'pending'
            }`}
          >
            {leaver.managerApproved ? '부서장 승인 완료' : '부서장 승인 대기'}
          </span>
          {leaver.managerApproved && leaver.managerApprovedAt ? (
            <span className="leaver-detail-approval-date">승인일: {leaver.managerApprovedAt}</span>
          ) : null}
          {session?.role === 'manager' && !leaver.managerApproved ? (
            <button
              type="button"
              className="leaver-detail-approve-button"
              onClick={() => approveByManager(leaver.id)}
            >
              부서장 승인
            </button>
          ) : null}
        </div>
      </div>

      <div className="checklist">
        {CHECKLIST_CATEGORIES.map((category) => {
          const categoryItems = items.filter((item) => item.category === category)
          return (
            <section key={category} className="checklist-category">
              <h2 className="checklist-category-title">{CHECKLIST_CATEGORY_LABELS[category]}</h2>
              {categoryItems.length === 0 ? (
                <p className="checklist-empty">등록된 항목이 없습니다.</p>
              ) : (
                <ul className="checklist-items">
                  {categoryItems.map((item) => (
                    <li key={item.id} className="checklist-item">
                      <label className="checklist-item-label">
                        <input
                          type="checkbox"
                          checked={item.done}
                          onChange={() => toggleChecklistItem(item.id)}
                          aria-label={`${item.title} 완료`}
                        />
                        <span className="checklist-item-title">{item.title}</span>
                      </label>
                      <span className="checklist-item-assignee">담당자: {item.assignee}</span>
                      <span className="checklist-item-due">기한: {item.dueDate}</span>
                      {item.done && item.completedAt ? (
                        <span className="checklist-item-completed">완료일: {item.completedAt}</span>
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
