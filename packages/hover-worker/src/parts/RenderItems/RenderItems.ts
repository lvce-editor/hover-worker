import type { HoverState } from '../HoverState/HoverState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import { getHoverVirtualDom } from '../GetHoverVirtualDom/GetHoverVirtualDom.ts'

export const renderItems = (oldState: HoverState, newState: HoverState): RenderCommand => {
  const { additionalSections, documentationVirtualDom, lineInfos, matchingDiagnostics, uid } = newState
  const dom = getHoverVirtualDom(lineInfos, documentationVirtualDom, matchingDiagnostics, additionalSections)
  return [/* method */ 'Viewlet.setDom2', uid, dom]
}
