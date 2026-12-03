import type { HoverState } from '../HoverState/HoverState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'

export interface Renderer {
  (oldState: HoverState, newState: HoverState): RenderCommand
}
