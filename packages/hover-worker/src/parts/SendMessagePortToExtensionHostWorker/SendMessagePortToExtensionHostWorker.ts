import * as EditorWorker from '../EditorWorker/EditorWorker.ts'

export const sendMessagePortToExtensionHostWorker = async (
  port: Parameters<typeof EditorWorker.sendMessagePortToExtensionManagementWorker>[0],
): Promise<void> => {
  await EditorWorker.sendMessagePortToExtensionManagementWorker(port)
}
