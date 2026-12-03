import type { Diagnostic } from '../GetHoverVirtualDom/GetHoverVirtualDom.ts'
import * as Assert from '../Assert/Assert.ts'
import * as EditorWorker from '../EditorWorker/EditorWorker.ts'
import { getHoverDetails } from '../GetHoverDetails/GetHoverDetails.ts'
import { getHoverPositionXy } from '../GetHoverPositionXy/GetHoverPositionXy.ts'
import { getOffsetAtCursor } from '../GetOffsetAtCursor/GetOffsetAtCursor.ts'
import { getPositionAtCursor } from '../GetPositionAtCursor/GetPositionAtCursor.ts'
import * as Hover from '../Hover/Hover.ts'

interface EditorDiagnostic extends Diagnostic {
  readonly rowIndex: number
}

interface EditorHoverInfo {
  readonly documentation: string
  readonly lineInfos: Awaited<ReturnType<typeof getHoverDetails>>['lineInfos']
  readonly matchingDiagnostics: EditorDiagnostic[]
  readonly x: number
  readonly y: number
}

const getMatchingDiagnostics = <TDiagnostic extends EditorDiagnostic>(
  diagnostics: readonly TDiagnostic[],
  rowIndex: number,
  columnIndex: number,
): TDiagnostic[] => {
  const matching: TDiagnostic[] = []
  for (const diagnostic of diagnostics) {
    if (diagnostic.rowIndex === rowIndex) {
      matching.push(diagnostic)
    }
  }
  return matching
}

export const getEditorHoverInfo = async (
  editorUid: number,
  editorLanguageId: string,
  hoverFullWidth: number,
  hoverPaddingLeft: number,
  hoverPaddingRight: number,
  hoverBorderLeft: number,
  hoverBorderRight: number,
  hoverDocumentationFontFamily: string,
  hoverDocumentationFontSize: number,
  hoverDocumentationLineHeight: string,
  fallbackDisplayStringLanguageId: string,
): Promise<EditorHoverInfo | undefined> => {
  Assert.number(editorUid)
  const { columnIndex, rowIndex } = await getPositionAtCursor(editorUid)
  const offset = getOffsetAtCursor(editorUid)

  const diagnostics: readonly EditorDiagnostic[] = await EditorWorker.invoke('Editor.getDiagnostics', editorUid)

  const wordPart = await EditorWorker.getWordBefore(editorUid, rowIndex, columnIndex)
  const wordStart = columnIndex - wordPart.length

  // TODO
  const editor = {}
  const { x, y } = getHoverPositionXy(editor, rowIndex, wordStart)
  const matchingDiagnostics = getMatchingDiagnostics(diagnostics, rowIndex, columnIndex)

  const { error, hover } = await Hover.getHover(editorUid, editorLanguageId, offset)
  if (!hover) {
    if (matchingDiagnostics.length === 0) {
      return undefined
    }
    return {
      documentation: '',
      lineInfos: [],
      matchingDiagnostics,
      x,
      y,
    }
  }

  const { documentation, lineInfos } = await getHoverDetails(
    hover,
    error,
    hoverFullWidth,
    hoverPaddingLeft,
    hoverPaddingRight,
    hoverBorderLeft,
    hoverBorderRight,
    hoverDocumentationFontFamily,
    hoverDocumentationFontSize,
    hoverDocumentationLineHeight,
    fallbackDisplayStringLanguageId,
  )

  if (!documentation && lineInfos.length === 0 && matchingDiagnostics.length === 0) {
    return undefined
  }

  return {
    documentation,
    lineInfos,
    matchingDiagnostics,
    x,
    y,
  }
}
