import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'editor.hover-show-only-documentation'

export const test: Test = async ({ Editor, expect, Extension, FileSystem, Locator, Main }) => {
  // arrange
  const url = import.meta.resolve('../fixtures/editor.hover-show-only-documentation')
  await using _extension = await Extension.addWebExtension(url)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/src/test.xyz`, 'globalThis.AbortSignal.abort()')
  await Main.openUri(`${tmpDir}/src/test.xyz`)
  await Editor.setCursor(0, 11)

  // act
  await Editor.openHover()

  // assert - hover should appear with documentation
  const hover = Locator('.EditorHover')
  const documentation = hover.locator('.HoverDocumentation p')
  await expect(hover).toBeVisible()
  await expect(documentation).toHaveText('only documentation field')
}
