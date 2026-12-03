import { test, expect } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleSashPointerMove } from '../src/parts/HandleSashPointerMove/HandleSashPointerMove.ts'

test('handleSashPointerMove should return the same state', () => {
  const mockState = createDefaultState()
  const result = handleSashPointerMove(mockState, 100, 200)

  expect(result).toBe(mockState)
})

test('handleSashPointerMove should handle different coordinates', () => {
  const mockState = createDefaultState()

  const result1 = handleSashPointerMove(mockState, 50, 75)
  const result2 = handleSashPointerMove(mockState, 150, 250)
  const result3 = handleSashPointerMove(mockState, 0, 0)

  expect(result1).toBe(mockState)
  expect(result2).toBe(mockState)
  expect(result3).toBe(mockState)
})

test('handleSashPointerMove should handle null/undefined values', () => {
  const mockState = createDefaultState()

  const result1 = handleSashPointerMove(mockState, null, null)
  const result2 = handleSashPointerMove(mockState, undefined, undefined)

  expect(result1).toBe(mockState)
  expect(result2).toBe(mockState)
})
