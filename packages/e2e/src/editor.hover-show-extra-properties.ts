import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'editor.hover-show-extra-properties'

export const test: Test = async ({ Editor, expect, Extension, FileSystem, Locator, Main }) => {
  // arrange
  const url = import.meta.resolve('../fixtures/editor.hover-show-extra-properties')
  await using _extension = await Extension.addWebExtension(url)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/src/test.xyz`, 'globalThis.AbortSignal.abort()')
  await Main.openUri(`${tmpDir}/src/test.xyz`)
  await Editor.setCursor(0, 11)

  // act
  await Editor.openHover()

  // assert - hover should appear, extra properties should be ignored
  const hover = Locator('.EditorHover')
  await expect(hover).toBeVisible()
  // Markdown renders a newline after the paragraph. Check the whole hover for unexpected content.
  await expect(hover).toHaveText('valid doc\n')
}
