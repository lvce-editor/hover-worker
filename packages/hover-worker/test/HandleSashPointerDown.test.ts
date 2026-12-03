import { test, expect } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleSashPointerDown } from '../src/parts/HandleSashPointerDown/HandleSashPointerDown.ts'

test('handleSashPointerDown should return the same state', () => {
  const mockState = createDefaultState()
  const result = handleSashPointerDown(mockState, 100, 200)

  expect(result).toBe(mockState)
})

test('handleSashPointerDown should handle different event coordinates', () => {
  const mockState = createDefaultState()

  const result1 = handleSashPointerDown(mockState, 50, 75)
  const result2 = handleSashPointerDown(mockState, 150, 250)
  const result3 = handleSashPointerDown(mockState, 0, 0)

  expect(result1).toBe(mockState)
  expect(result2).toBe(mockState)
  expect(result3).toBe(mockState)
})

test('handleSashPointerDown should handle null/undefined values', () => {
  const mockState = createDefaultState()

  const result1 = handleSashPointerDown(mockState, null, null)
  const result2 = handleSashPointerDown(mockState, undefined, undefined)

  expect(result1).toBe(mockState)
  expect(result2).toBe(mockState)
})
