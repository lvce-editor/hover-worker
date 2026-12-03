import { test, expect } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { renderContent } from '../src/parts/RenderContent/RenderContent.ts'

test('renderContent should return array for valid input', () => {
  const result = renderContent({ ...createDefaultState(), uid: 123 }, { ...createDefaultState(), uid: 456 })

  expect(Array.isArray(result)).toBe(true)
  expect(result).toHaveLength(3)
  expect(result[0]).toBe('Viewlet.setDom2')
  expect(result[1]).toBe(456)
})

test('renderContent should handle different state objects', () => {
  const state1 = { ...createDefaultState(), uid: 111 }
  const state2 = { ...createDefaultState(), uid: 222 }

  const result1 = renderContent(state1, state2)
  const result2 = renderContent(state2, state1)

  expect(Array.isArray(result1)).toBe(true)
  expect(Array.isArray(result2)).toBe(true)
  expect(result1[1]).toBe(222)
  expect(result2[1]).toBe(111)
})
