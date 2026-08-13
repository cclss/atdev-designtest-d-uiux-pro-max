import { useAuth } from '../../auth/useAuth'
import { useMockData } from '../../store/useMockData'
import { daysUntil } from '../../utils/date'
import './LeaverHomePage.css'

/**
 * Leaver-side entry point. Deliberately minimal for this grain — the
 * checklist completion UI and handover registration are out of scope here;
 * this page only proves the leaver route tree renders and can read the
 * shared mock store (same progress calculation the admin side uses).
 */
export function LeaverHomePage() {
  const { session } = useAuth()
  const { leavers, getProgress } = useMockData()

  const me = leavers.find((l) => l.username === session?.username)

  if (!me) {
    return <p>연결된 퇴사자 정보를 찾을 수 없습니다. 관리자에게 문의하세요.</p>
  }

  const progress = getProgress(me.id)

  return (
    <div>
      <h1 className="leaver-home-title">안녕하세요, {me.name}님</h1>
      <p className="leaver-home-desc">
        마지막 근무일 {me.lastWorkingDay}까지 {daysUntil(me.lastWorkingDay)}일 남았습니다.
      </p>

      <div className="leaver-home-progress">
        진행률 <strong>{progress.percent}%</strong> ({progress.completedItems}/{progress.totalItems})
      </div>
    </div>
  )
}
