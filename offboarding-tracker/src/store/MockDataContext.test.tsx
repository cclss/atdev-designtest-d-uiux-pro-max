import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { ReactNode } from 'react'
import { MockDataProvider } from './MockDataContext'
import { useMockData } from './useMockData'
import { CHECKLIST_CATEGORIES } from '../types/domain'

function wrapper({ children }: { children: ReactNode }) {
  return <MockDataProvider>{children}</MockDataProvider>
}

describe('MockDataContext', () => {
  it('seeds each leaver with the 5 required checklist categories', () => {
    const { result } = renderHook(() => useMockData(), { wrapper })
    const leaver = result.current.leavers[0]
    const categories = result.current.checklistItems
      .filter((item) => item.leaverId === leaver.id)
      .map((item) => item.category)
      .sort()
    expect(categories).toEqual([...CHECKLIST_CATEGORIES].sort())
  })

  it('toggling a checklist item updates the shared progress calculation', () => {
    const { result } = renderHook(() => useMockData(), { wrapper })
    const leaver = result.current.leavers[0]
    const before = result.current.getProgress(leaver.id)
    const item = result.current.checklistItems.find((i) => i.leaverId === leaver.id)!

    act(() => {
      result.current.toggleChecklistItem(item.id)
    })

    const after = result.current.getProgress(leaver.id)
    expect(after.completedItems).toBe(before.completedItems + 1)
    expect(result.current.checklistItems.find((i) => i.id === item.id)?.done).toBe(true)
  })

  it('approveByManager marks the leaver as approved', () => {
    const { result } = renderHook(() => useMockData(), { wrapper })
    const leaver = result.current.leavers.find((l) => !l.managerApproved)!

    act(() => {
      result.current.approveByManager(leaver.id)
    })

    expect(result.current.leavers.find((l) => l.id === leaver.id)?.managerApproved).toBe(true)
  })

  it('addLeaver appends a new leaver that starts unapproved', () => {
    const { result } = renderHook(() => useMockData(), { wrapper })
    const countBefore = result.current.leavers.length

    act(() => {
      result.current.addLeaver({
        name: '테스트 유저',
        username: 'newleaver',
        departmentId: 'dept-dev',
        lastWorkingDay: '2026-12-31',
      })
    })

    expect(result.current.leavers.length).toBe(countBefore + 1)
    expect(result.current.leavers.at(-1)?.managerApproved).toBe(false)
  })

  it('addHandoverEntry records an entry retrievable from state', () => {
    const { result } = renderHook(() => useMockData(), { wrapper })

    act(() => {
      result.current.addHandoverEntry({
        leaverId: result.current.leavers[0].id,
        item: '노트북',
        recipient: '팀장',
        note: '초기화 완료 후 전달',
      })
    })

    expect(result.current.handoverEntries).toHaveLength(1)
    expect(result.current.handoverEntries[0].item).toBe('노트북')
  })
})
