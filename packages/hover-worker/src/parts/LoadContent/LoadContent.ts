import type { HoverSection } from '../HoverSection/HoverSection.ts'
import type { HoverState } from '../HoverState/HoverState.ts'
import type { VirtualDomNode } from '../VirtualDomNode/VirtualDomNode.ts'
import * as Close from '../Close/Close.ts'
import * as GetDiagnosticHeight from '../GetDiagnosticHeight/GetDiagnosticHeight.ts'
import { getEditorSnapshot } from '../GetEditorSnapshot/GetEditorSnapshot.ts'
import { getEditorHoverInfo } from '../GetHoverInfo/GetHoverInfo.ts'
import * as GetPositionAtCursor from '../GetPositionAtCursor/GetPositionAtCursor.ts'
import * as GetWordAtOffset from '../GetWordAtOffset/GetWordAtOffset.ts'
import * as RendererWorker from '../RendererWorker/RendererWorker.ts'

const getDocumentationVirtualDom = async (documentation: string): Promise<readonly VirtualDomNode[]> => {
  return documentation ? RendererWorker.invoke('Markdown.getVirtualDomFromMarkdown', documentation) : []
}

export const loadContent = async (state: HoverState): Promise<HoverState> => {
  const {
    editorLanguageId,
    editorUid,
    fallbackDisplayStringLanguageId,
    height: currentHeight,
    hoverBorderLeft,
    hoverBorderRight,
    hoverDocumentationFontFamily,
    hoverDocumentationFontSize,
    hoverDocumentationLineHeight,
    hoverFullWidth,
    hoverPaddingLeft,
    hoverPaddingRight,
  } = state
  const snapshot = await getEditorSnapshot(editorUid)
  const wordAtOffset = await GetWordAtOffset.getWordAtOffset(editorUid)
  const { x, y } = await GetPositionAtCursor.getPositionAtCursor(editorUid)

  const info = await getEditorHoverInfo(
    editorUid,
    editorLanguageId,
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
  if ((await getEditorSnapshot(editorUid)) !== snapshot) {
    // The cursor moved or the text changed in the meantime, so the result belongs to an old position.
    return state
  }
  if (!info) {
    return Close.close(state)
  }
  const { additionalDetails, documentation, lineInfos, matchingDiagnostics } = info
  const width = 300
  const height =
    matchingDiagnostics.length > 0
      ? Math.min(
          300,
          await GetDiagnosticHeight.getDiagnosticHeight(
            matchingDiagnostics,
            hoverDocumentationFontFamily,
            hoverDocumentationFontSize,
            hoverDocumentationLineHeight,
            width - hoverBorderLeft - hoverBorderRight,
          ),
        )
      : currentHeight
  const documentationVirtualDom = await getDocumentationVirtualDom(documentation)
  const additionalSections = await Promise.all(
    additionalDetails.map(async (details): Promise<HoverSection> => ({
      documentationVirtualDom: await getDocumentationVirtualDom(details.documentation),
      lineInfos: details.lineInfos,
    })),
  )
  return {
    ...state,
    additionalSections,
    documentation,
    documentationVirtualDom,
    height,
    leadingWord: wordAtOffset,
    lineInfos,
    matchingDiagnostics,
    width,
    x,
    y,
  }
}
