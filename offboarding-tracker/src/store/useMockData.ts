import { useContext } from 'react'
import { MockDataContext, type MockDataContextValue } from './mock-data-context'

export function useMockData(): MockDataContextValue {
  const ctx = useContext(MockDataContext)
  if (!ctx) throw new Error('useMockData must be used within a MockDataProvider')
  return ctx
}
