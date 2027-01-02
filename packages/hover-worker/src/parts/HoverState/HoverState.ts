import type { Diagnostic } from '../GetHoverVirtualDom/GetHoverVirtualDom.ts'
import type { HoverSection } from '../HoverSection/HoverSection.ts'
import type { VirtualDomNode } from '../VirtualDomNode/VirtualDomNode.ts'
type LineInfo = readonly string[]

export interface HoverState {
  // Hovers of further extensions, shown below the first one.
  readonly additionalSections: readonly HoverSection[]
  readonly documentation: string
  readonly documentationVirtualDom: readonly VirtualDomNode[]
  readonly editorLanguageId: string
  readonly editorUid: number
  readonly fallbackDisplayStringLanguageId: string
  readonly focused: boolean
  readonly focusedIndex: number
  readonly height: number
  readonly hoverBorderLeft: number
  readonly hoverBorderRight: number
  readonly hoverDocumentationFontFamily: string
  readonly hoverDocumentationFontSize: number
  readonly hoverDocumentationLineHeight: string
  readonly hoverFullWidth: number
  readonly hoverPaddingLeft: number
  readonly hoverPaddingRight: number
  readonly leadingWord: string
  readonly lineInfos: readonly LineInfo[]
  readonly matchingDiagnostics: readonly Diagnostic[]
  readonly uid: number
  readonly version: number
  readonly width: number
  readonly x: number
  readonly y: number
}
