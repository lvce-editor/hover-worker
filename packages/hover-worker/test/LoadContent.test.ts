import { expect, jest, test } from '@jest/globals'
import { createMockRpc } from '@lvce-editor/rpc'
import { EditorWorker, ExtensionManagementWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { loadContent } from '../src/parts/LoadContent/LoadContent.ts'
import * as VirtualDomElements from '../src/parts/VirtualDomElements/VirtualDomElements.ts'
import { text } from '../src/parts/VirtualDomHelpers/VirtualDomHelpers.ts'

const configureRpc = (hover: unknown, diagnostics: readonly unknown[] = [], measuredHeight = 41): void => {
  RendererWorker.set(
    createMockRpc({
      commandMap: {
        'Markdown.getVirtualDomFromMarkdown': () => [{ childCount: 1, type: VirtualDomElements.Div }, text('rendered docs')],
        'MeasureTextHeight.measureTextBlockHeight': () => measuredHeight,
      },
    }),
  )
  EditorWorker.set(
    createMockRpc({
      commandMap: {
        'Editor.getDiagnostics': () => diagnostics,
        'Editor.getLines2': () => ['const test = 1'],
        'Editor.getPositionAtCursor': () => ({ columnIndex: 5, rowIndex: 2, x: 12, y: 34 }),
        'Editor.getUri': () => 'file:///test.ts',
        'Editor.getWordAtOffset2': () => 'leading',
        'Editor.getWordBefore2': () => 'word',
      },
    }),
  )
  ExtensionManagementWorker.set(createMockRpc({ commandMap: { 'Extensions.executeHoverProvider': () => hover } }))
}

test('loadContent closes the widget when there is no hover content', async () => {
  const closeWidget = jest.fn()
  RendererWorker.set(createMockRpc({ commandMap: {} }))
  EditorWorker.set(
    createMockRpc({
      commandMap: {
        'Editor.closeWidget2': closeWidget,
        'Editor.getDiagnostics': () => [],
        'Editor.getLines2': () => ['const test = 1'],
        'Editor.getPositionAtCursor': () => ({ x: 12, y: 34 }),
        'Editor.getUri': () => 'file:///test.ts',
        'Editor.getWordAtOffset2': () => 'leading',
        'Editor.getWordBefore2': () => 'word',
      },
    }),
  )
  ExtensionManagementWorker.set(createMockRpc({ commandMap: { 'Extensions.executeHoverProvider': () => undefined } }))
  const state = createDefaultState()
  await expect(loadContent(state)).resolves.toBe(state)
  expect(closeWidget).toHaveBeenCalledTimes(1)
})

test('loadContent applies loaded hover content to the state', async () => {
  configureRpc({ documentation: 'docs' })
  const state = createDefaultState()
  await expect(loadContent(state)).resolves.toMatchObject({
    documentation: 'docs',
    documentationVirtualDom: [{ childCount: 1, type: VirtualDomElements.Div }, text('rendered docs')],
    leadingWord: 'leading',
    width: 300,
    x: 12,
    y: 34,
  })
})

test('loadContent keeps diagnostic-only hover details open', async () => {
  configureRpc({}, [{ code: 1, message: 'problem', rowIndex: 2, source: 'TypeScript' }])
  const state = createDefaultState()
  await expect(loadContent(state)).resolves.toMatchObject({
    documentation: '',
    height: 43,
    matchingDiagnostics: [{ code: 1, message: 'problem', rowIndex: 2, source: 'TypeScript' }],
    width: 300,
  })
})

test('loadContent caps diagnostic hover height at 300 pixels', async () => {
  configureRpc({}, [{ code: 1, message: 'problem', rowIndex: 2, source: 'TypeScript' }], 500)
  const state = createDefaultState()
  await expect(loadContent(state)).resolves.toMatchObject({
    height: 300,
    width: 300,
  })
})

test('loadContent shows the hovers of several extensions in order', async () => {
  configureRpc({ additionalHovers: [{ documentation: 'second' }, {}, undefined, { text: 'third' }], documentation: 'first' })
  const documentationVirtualDom = [{ childCount: 1, type: VirtualDomElements.Div }, text('rendered docs')]
  await expect(loadContent(createDefaultState())).resolves.toMatchObject({
    additionalSections: [
      { documentationVirtualDom, lineInfos: [] },
      { documentationVirtualDom, lineInfos: [] },
    ],
    documentation: 'first',
    documentationVirtualDom,
  })
})

interface EditorContent {
  readonly columnIndex: number
  readonly lines: readonly string[]
}

test.each<readonly [string, EditorContent]>([
  ['the cursor moved', { columnIndex: 6, lines: ['const test = 1'] }],
  ['the text changed', { columnIndex: 5, lines: ['let test = 1'] }],
])('loadContent discards a late result after %s', async (_name, change) => {
  const closeWidget = jest.fn()
  let current: EditorContent = { columnIndex: 5, lines: ['const test = 1'] }
  RendererWorker.set(createMockRpc({ commandMap: { 'MeasureTextHeight.measureTextBlockHeight': () => 41 } }))
  EditorWorker.set(
    createMockRpc({
      commandMap: {
        'Editor.closeWidget2': closeWidget,
        'Editor.getDiagnostics': () => [],
        'Editor.getLines2': () => current.lines,
        'Editor.getPositionAtCursor': () => ({ columnIndex: current.columnIndex, rowIndex: 2, x: 12, y: 34 }),
        'Editor.getUri': () => 'file:///test.ts',
        'Editor.getWordAtOffset2': () => 'leading',
        'Editor.getWordBefore2': () => 'word',
      },
    }),
  )
  ExtensionManagementWorker.set(
    createMockRpc({
      commandMap: {
        'Extensions.executeHoverProvider': () => {
          current = change
          return { documentation: 'late' }
        },
      },
    }),
  )
  const state = createDefaultState()
  await expect(loadContent(state)).resolves.toBe(state)
  expect(closeWidget).not.toHaveBeenCalled()
})
