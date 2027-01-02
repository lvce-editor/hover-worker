import * as EditorWorker from '../EditorWorker/EditorWorker.ts'
import * as GetPositionAtCursor from '../GetPositionAtCursor/GetPositionAtCursor.ts'

// Identifies the document, its text and the cursor position, to detect that a hover result is outdated.
export const getEditorSnapshot = async (editorUid: number): Promise<string> => {
  const [lines, uri, { columnIndex, rowIndex }] = await Promise.all([
    EditorWorker.getLines(editorUid),
    EditorWorker.getUri(editorUid),
    GetPositionAtCursor.getPositionAtCursor(editorUid),
  ])
  return JSON.stringify([uri, rowIndex, columnIndex, lines])
}
