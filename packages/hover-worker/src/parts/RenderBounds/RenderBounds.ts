import type { HoverState } from '../HoverState/HoverState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import * as RenderMethod from '../RenderMethod/RenderMethod.ts'

export const renderBounds = (oldState: HoverState, newState: HoverState): RenderCommand => {
  const { height, uid, width, x, y } = newState
  return [RenderMethod.SetBounds, uid, x, y, width, height]
}
