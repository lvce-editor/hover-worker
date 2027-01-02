import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'editor.diagnostic-hover-show'

export const test: Test = async ({ Editor, expect, Extension, FileSystem, Locator, Main }) => {
  // arrange
  const url = import.meta.resolve('../fixtures/editor.diagnostic-hover-show')
  await using _extension = await Extension.addWebExtension(url)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/src/test.xyz`, 'globalThis.AbortSignal.abort()')
  await Main.openUri(`${tmpDir}/src/test.xyz`)
  // Hover content comes only from asynchronously provided diagnostics; wait until they are applied.
  const diagnostic = Locator('.Diagnostic')
  await expect(diagnostic).toHaveCount(1)
  await Editor.setCursor(0, 11)

  // act
  await Editor.openHover()

  // assert
  const hover = Locator('.EditorHover')
  await expect(hover).toBeVisible()
  const problem = Locator('.HoverProblem')
  await expect(problem).toBeVisible()
  const problemMessage = Locator('.HoverProblemMessage')
  await expect(problemMessage).toBeVisible()
  await expect(problemMessage).toHaveText('error')
  const problemDetail = Locator('.HoverProblemDetail')
  await expect(problemDetail).toBeVisible()
  await expect(problemDetail).toHaveText('hover-test (E001)')
}
