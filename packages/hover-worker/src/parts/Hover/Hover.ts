import type { Hover } from '../GetHoverDetails/GetHoverDetails.ts'
import * as Assert from '../Assert/Assert.ts'
import * as ExtensionManagementHover from '../ExtensionManagementHover/ExtensionManagementHover.ts'

interface HoverSuccessResult {
  readonly error: undefined
  readonly hover: Hover | undefined
}

interface HoverErrorResult {
  readonly error: unknown
  readonly hover: undefined
}

type HoverResult = HoverSuccessResult | HoverErrorResult

export const getHover = async (editorUid: number, editorLanguageId: string, offset: number): Promise<HoverResult> => {
  try {
    Assert.number(editorUid)
    Assert.number(offset)
    const hover = await ExtensionManagementHover.executeHoverProvider(editorUid, editorLanguageId, offset)
    return {
      error: undefined,
      hover,
    }
  } catch (error) {
    return {
      error,
      hover: undefined,
    }
  }
}
