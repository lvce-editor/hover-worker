import type { HoverSection } from '../HoverSection/HoverSection.ts'
import type { VirtualDomNode } from '../VirtualDomNode/VirtualDomNode.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import * as GetLineInfosVirtualDom from '../GetLineInfosVirtualDom/GetLineInfosVirtualDom.ts'
import * as MergeClassNames from '../MergeClassNames/MergeClassNames.ts'
import * as VirtualDomElements from '../VirtualDomElements/VirtualDomElements.ts'
import { text } from '../VirtualDomHelpers/VirtualDomHelpers.ts'

export interface Diagnostic {
  readonly code: number
  readonly message: string
  readonly source: string
}

const hoverClassName = MergeClassNames.mergeClassNames(ClassNames.Viewlet, ClassNames.EditorHover)
const problemClassName = MergeClassNames.mergeClassNames(ClassNames.HoverDisplayString, ClassNames.HoverProblem)
const hoverDocumentationClassName = MergeClassNames.mergeClassNames(ClassNames.HoverDocumentation, 'Markdown')

const separatedDocumentationClassName = MergeClassNames.mergeClassNames(hoverDocumentationClassName, ClassNames.HoverDocumentationSeparated)

const hoverProblemMessage: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.HoverProblemMessage,
  type: VirtualDomElements.Span,
}

const hoverProblemDetail: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.HoverProblemDetail,
  type: VirtualDomElements.Span,
}

const sash: VirtualDomNode = {
  childCount: 0,
  className: MergeClassNames.mergeClassNames('Sash', 'SashVertical', 'SashResize'),
  onPointerDown: DomEventListenerFunctions.HandleSashPointerDown,
  type: VirtualDomElements.Div,
}

const getSectionChildCount = ({ documentationVirtualDom, lineInfos }: HoverSection): number => {
  return (lineInfos.length > 0 ? 1 : 0) + (documentationVirtualDom.length > 0 ? 1 : 0)
}

const getDocumentationChildCount = (documentationVirtualDom: readonly VirtualDomNode[]): number => {
  let stack: VirtualDomNode[] = []
  for (let i = documentationVirtualDom.length - 1; i >= 0; i--) {
    const node = documentationVirtualDom[i]
    if (node.childCount > 0) {
      stack = stack.slice(node.childCount)
    }
    stack.unshift(node)
  }
  return stack.length
}

const getSectionVirtualDom = ({ documentationVirtualDom, lineInfos }: HoverSection, index: number): readonly VirtualDomNode[] => {
  const dom: VirtualDomNode[] = []
  if (lineInfos.length > 0) {
    dom.push(
      {
        childCount: lineInfos.length,
        className: ClassNames.HoverDisplayString,
        type: VirtualDomElements.Div,
      },
      ...GetLineInfosVirtualDom.getLineInfosVirtualDom(lineInfos),
    )
  }
  if (documentationVirtualDom.length > 0) {
    dom.push(
      {
        childCount: getDocumentationChildCount(documentationVirtualDom),
        // A display string already has a border above it.
        className: lineInfos.length === 0 && index > 0 ? separatedDocumentationClassName : hoverDocumentationClassName,
        type: VirtualDomElements.Div,
      },
      ...documentationVirtualDom,
    )
  }
  return dom
}

export const getHoverVirtualDom = (
  lineInfos: readonly (readonly string[])[],
  documentationVirtualDom: readonly VirtualDomNode[],
  diagnostics: readonly Diagnostic[],
  additionalSections: readonly HoverSection[] = [],
): readonly VirtualDomNode[] => {
  if (lineInfos.length === 0 && documentationVirtualDom.length === 0 && diagnostics.length === 0) {
    return []
  }
  const dom: VirtualDomNode[] = []
  const sections: readonly HoverSection[] = [{ documentationVirtualDom, lineInfos }, ...additionalSections]
  const diagnosticsCount = diagnostics.length > 0 ? 1 : 0
  const sectionsCount = sections.reduce((total, section) => total + getSectionChildCount(section), 0)
  dom.push({
    childCount: diagnosticsCount + sectionsCount + 1,
    className: hoverClassName,
    type: VirtualDomElements.Div,
  })
  if (diagnostics.length > 0) {
    dom.push({
      childCount: diagnostics.length * 2,
      className: problemClassName,
      type: VirtualDomElements.Div,
    })
    for (const diagnostic of diagnostics) {
      dom.push(hoverProblemMessage, text(diagnostic.message), hoverProblemDetail, text(`${diagnostic.source} (${diagnostic.code})`))
    }
  }

  dom.push(...sections.flatMap(getSectionVirtualDom))
  dom.push(sash)

  return dom
}
