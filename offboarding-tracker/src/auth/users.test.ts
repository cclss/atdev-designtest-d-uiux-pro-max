import { describe, expect, it } from 'vitest'
import { entryPathForRole, findAccount, MOCK_ACCOUNTS } from './users'

describe('findAccount', () => {
  it('accepts admin/1234 as hr role', () => {
    const account = findAccount('admin', '1234')
    expect(account?.role).toBe('hr')
  })

  it('accepts manager/1234 as manager role', () => {
    const account = findAccount('manager', '1234')
    expect(account?.role).toBe('manager')
  })

  it('accepts user/1234 as leaver role', () => {
    const account = findAccount('user', '1234')
    expect(account?.role).toBe('leaver')
  })

  it('rejects a wrong password', () => {
    expect(findAccount('admin', 'wrong')).toBeUndefined()
  })

  it('rejects an unknown username', () => {
    expect(findAccount('nobody', '1234')).toBeUndefined()
  })

  it('exposes exactly the 3 hardcoded accounts', () => {
    expect(MOCK_ACCOUNTS.map((a) => a.username).sort()).toEqual(['admin', 'manager', 'user'])
  })
})

describe('entryPathForRole', () => {
  it('sends hr and manager to /admin', () => {
    expect(entryPathForRole('hr')).toBe('/admin')
    expect(entryPathForRole('manager')).toBe('/admin')
  })

  it('sends leaver to /leaver', () => {
    expect(entryPathForRole('leaver')).toBe('/leaver')
  })
})
