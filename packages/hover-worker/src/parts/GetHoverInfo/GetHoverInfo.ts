import type { Diagnostic } from '../GetHoverVirtualDom/GetHoverVirtualDom.ts'
import * as Assert from '../Assert/Assert.ts'
import * as EditorWorker from '../EditorWorker/EditorWorker.ts'
import { getHoverDetails, type Hover as HoverResult, type HoverDetails } from '../GetHoverDetails/GetHoverDetails.ts'
import { getHoverPositionXy } from '../GetHoverPositionXy/GetHoverPositionXy.ts'
import { getOffsetAtCursor } from '../GetOffsetAtCursor/GetOffsetAtCursor.ts'
import { getPositionAtCursor } from '../GetPositionAtCursor/GetPositionAtCursor.ts'
import * as Hover from '../Hover/Hover.ts'

interface EditorDiagnostic extends Diagnostic {
  readonly rowIndex: number
}

interface EditorHoverInfo {
  readonly additionalDetails: readonly HoverDetails[]
  readonly documentation: string
  readonly lineInfos: Awaited<ReturnType<typeof getHoverDetails>>['lineInfos']
  readonly matchingDiagnostics: EditorDiagnostic[]
  readonly x: number
  readonly y: number
}

const getHovers = (hover: HoverResult): readonly HoverResult[] => {
  const { additionalHovers } = hover
  if (!Array.isArray(additionalHovers)) {
    return [hover]
  }
  return [hover, ...additionalHovers.filter((item) => item && typeof item === 'object')]
}

const hasContent = ({ documentation, lineInfos }: HoverDetails): boolean => {
  return documentation !== '' || lineInfos.length > 0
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
      additionalDetails: [],
      documentation: '',
      lineInfos: [],
      matchingDiagnostics,
      x,
      y,
    }
  }

  const allDetails = await Promise.all(
    getHovers(hover).map((item) =>
      getHoverDetails(
        item,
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
      ),
    ),
  )
  const details = allDetails.filter(hasContent)
  if (details.length === 0 && matchingDiagnostics.length === 0) {
    return undefined
  }
  const firstDetails = details.at(0)

  return {
    additionalDetails: details.slice(1),
    documentation: firstDetails?.documentation ?? '',
    lineInfos: firstDetails?.lineInfos ?? [],
    matchingDiagnostics,
    x,
    y,
  }
}
