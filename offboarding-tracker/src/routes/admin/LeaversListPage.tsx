import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import { useMockData } from '../../store/useMockData'
import type { LeaverStatus } from '../../types/domain'
import './LeaversListPage.css'

const STATUS_LABEL: Record<LeaverStatus, string> = {
  in_progress: '진행중',
  delayed: '지연',
  completed: '완료',
}

type StatusFilter = 'all' | LeaverStatus

const STATUS_FILTER_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: '전체 상태' },
  { value: 'in_progress', label: '진행중' },
  { value: 'delayed', label: '지연' },
  { value: 'completed', label: '완료' },
]

/**
 * Admin-side index route: the leavers list (검색 + 상태 필터 + 테이블).
 * Manager accounts are scoped to their own department (user-dept mapping);
 * hr sees everyone. Search/filter are local UI state — they don't need to be
 * shared across screens, so nothing here touches the MockDataContext shape.
 */
export function LeaversListPage() {
  const { session } = useAuth()
  const { leavers, getDepartmentName, getProgress } = useMockData()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')

  const scopedLeavers =
    session?.role === 'manager'
      ? leavers.filter((l) => l.departmentId === session.departmentId)
      : leavers

  const filteredLeavers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return scopedLeavers.filter((leaver) => {
      const matchesQuery =
        normalizedQuery === '' ||
        leaver.name.toLowerCase().includes(normalizedQuery) ||
        getDepartmentName(leaver.departmentId).toLowerCase().includes(normalizedQuery)
      const matchesStatus = statusFilter === 'all' || getProgress(leaver.id).status === statusFilter
      return matchesQuery && matchesStatus
    })
  }, [scopedLeavers, query, statusFilter, getDepartmentName, getProgress])

  return (
    <div>
      <h1 className="leavers-list-title">퇴사 예정자 목록</h1>
      <p className="leavers-list-desc">
        {session?.role === 'manager'
          ? `${getDepartmentName(session.departmentId ?? '')} 소속 퇴사 예정자 목록`
          : '전체 퇴사 예정자 목록'}
      </p>

      <div className="leavers-list-controls">
        <input
          type="search"
          aria-label="이름 또는 소속 검색"
          placeholder="이름 또는 소속 검색"
          className="leavers-list-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label="상태 필터"
          className="leavers-list-status-filter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
        >
          {STATUS_FILTER_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="leavers-list-new-button"
          onClick={() => navigate('/admin/new')}
        >
          새 퇴사자 등록
        </button>
      </div>

      {filteredLeavers.length === 0 ? (
        <p className="leavers-list-empty">조건에 맞는 퇴사 예정자가 없습니다.</p>
      ) : (
        <table className="leavers-list-table">
          <thead>
            <tr>
              <th scope="col">이름</th>
              <th scope="col">소속</th>
              <th scope="col">마지막 근무일</th>
              <th scope="col">진행률</th>
              <th scope="col">상태</th>
              <th scope="col">부서장 승인</th>
            </tr>
          </thead>
          <tbody>
            {filteredLeavers.map((leaver) => {
              const progress = getProgress(leaver.id)
              const goToDetail = () => navigate(`/admin/leavers/${leaver.id}`)
              return (
                <tr
                  key={leaver.id}
                  className="leavers-list-row"
                  tabIndex={0}
                  aria-label={`${leaver.name} 상세 보기`}
                  onClick={goToDetail}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      goToDetail()
                    }
                  }}
                >
                  <td>{leaver.name}</td>
                  <td>{getDepartmentName(leaver.departmentId)}</td>
                  <td>{leaver.lastWorkingDay}</td>
                  <td>{progress.percent}%</td>
                  <td>
                    <span className={`leavers-list-status leavers-list-status-${progress.status}`}>
                      {STATUS_LABEL[progress.status]}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`leavers-list-approval leavers-list-approval-${
                        leaver.managerApproved ? 'approved' : 'pending'
                      }`}
                    >
                      {leaver.managerApproved ? '승인 완료' : '승인 대기'}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </div>
  )
}
