import { ViewletCommand } from '@lvce-editor/constants'
import type { HoverState } from '../HoverState/HoverState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import * as WhenExpression from '../WhenExpression/WhenExpression.ts'

export const renderFocusContext = (oldState: HoverState, newState: HoverState): RenderCommand => {
  return [ViewletCommand.SetFocusContext, WhenExpression.FocusEditorRename]
}
