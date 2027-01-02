import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'editor.hover-show-wrong-property-types'

export const test: Test = async ({ Editor, expect, Extension, FileSystem, Locator, Main }) => {
  // arrange
  const url = import.meta.resolve('../fixtures/editor.hover-show-wrong-property-types')
  await using _extension = await Extension.addWebExtension(url)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/src/test.xyz`, 'globalThis.AbortSignal.abort()')
  await Main.openUri(`${tmpDir}/src/test.xyz`)
  await Editor.setCursor(0, 11)

  // act
  await Editor.openHover()

  // assert - invalid property types render no hover content
  const documentation = Locator('.HoverDocumentation')
  await expect(documentation).toBeHidden()
}
