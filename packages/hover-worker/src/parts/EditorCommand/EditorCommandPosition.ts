//  @deprecated this doesn't work for variable width characters (unicode/emoji).
// Use position computation in renderer process instead

/*
 * @param {object} editor
 * @param {number} rowIndex
 * @param {number} columnIndex
 * @returns
 */
export interface EditorGeometry {
  readonly columnWidth?: number
  readonly height?: number
  readonly rowHeight?: number
  readonly x?: number
  readonly y?: number
}

export const x = (editor: EditorGeometry, rowIndex: number, columnIndex: number): number => {
  const { columnWidth = NaN, x = NaN } = editor
  const offsetX = columnIndex * columnWidth + x
  return offsetX
}

export const y = (editor: EditorGeometry, rowIndex: number): number => {
  const { rowHeight = NaN, y = NaN } = editor
  const offsetY = (rowIndex + 1) * rowHeight + y
  return offsetY
}
