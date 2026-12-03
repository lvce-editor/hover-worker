import * as EditorPosition from '../EditorCommand/EditorCommandPosition.ts'

interface Xy {
  readonly x: number
  readonly y: number
}

export const getHoverPositionXy = (editor: EditorPosition.EditorGeometry, rowIndex: number, wordStart: number): Xy => {
  const x = EditorPosition.x(editor, rowIndex, wordStart)
  const { height = NaN, y: editorY = NaN } = editor
  const y = height - EditorPosition.y(editor, rowIndex) + editorY + 40
  return {
    x,
    y,
  }
}
