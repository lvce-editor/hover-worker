import type { HoverState } from '../HoverState/HoverState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import * as RenderMethod from '../RenderMethod/RenderMethod.ts'

export const renderUid = (oldState: HoverState, newState: HoverState): RenderCommand => {
  const { editorUid, uid } = newState
  return [RenderMethod.SetUid, uid, editorUid]
}
