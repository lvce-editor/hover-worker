import { test, expect } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleSashPointerUp } from '../src/parts/HandleSashPointerUp/HandleSashPointerUp.ts'

test('handleSashPointerUp should return the same state', () => {
  const mockState = createDefaultState()
  const result = handleSashPointerUp(mockState, 100, 200)

  expect(result).toBe(mockState)
})

test('handleSashPointerUp should handle different coordinates', () => {
  const mockState = createDefaultState()

  const result1 = handleSashPointerUp(mockState, 50, 75)
  const result2 = handleSashPointerUp(mockState, 150, 250)
  const result3 = handleSashPointerUp(mockState, 0, 0)

  expect(result1).toBe(mockState)
  expect(result2).toBe(mockState)
  expect(result3).toBe(mockState)
})

test('handleSashPointerUp should handle null/undefined values', () => {
  const mockState = createDefaultState()

  const result1 = handleSashPointerUp(mockState, null, null)
  const result2 = handleSashPointerUp(mockState, undefined, undefined)

  expect(result1).toBe(mockState)
  expect(result2).toBe(mockState)
})
