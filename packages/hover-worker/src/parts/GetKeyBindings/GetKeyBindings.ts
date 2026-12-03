import * as KeyCode from '../KeyCode/KeyCode.ts'
import * as KeyModifier from '../KeyModifier/KeyModifier.ts'
import * as WhenExpression from '../WhenExpression/WhenExpression.ts'
import * as WidgetId from '../WidgetId/WidgetId.ts'

interface KeyBindingCommand {
  readonly args: readonly [name: string, method: string, editorId: number, widgetId: number]
  readonly command: string
}

export interface KeyBinding extends KeyBindingCommand {
  readonly key: number
  readonly when: number
}

const getCommand = (shortId: string): KeyBindingCommand => {
  return {
    args: ['Hovers', `Hovers.${shortId}`, 0, WidgetId.Hover],
    command: 'Editor.executeWidgetCommand',
  }
}

export const getKeyBindings = (): readonly KeyBinding[] => {
  return [
    {
      key: KeyCode.DownArrow,
      ...getCommand('focusNext'),
      when: WhenExpression.FocusEditorHovers,
    },
    {
      key: KeyCode.UpArrow,
      ...getCommand('focusPrevious'),
      when: WhenExpression.FocusEditorHovers,
    },
    {
      key: KeyCode.Enter,
      ...getCommand('selectCurrent'),
      when: WhenExpression.FocusEditorHovers,
    },
    {
      key: KeyCode.End,
      ...getCommand('focusLast'),
      when: WhenExpression.FocusEditorHovers,
    },
    {
      key: KeyCode.Home,
      ...getCommand('focusFirst'),
      when: WhenExpression.FocusEditorHovers,
    },
    {
      key: KeyModifier.CtrlCmd | KeyCode.Space,
      ...getCommand('toggleDetails'),
      when: WhenExpression.FocusEditorHovers,
    },
    {
      key: KeyCode.Escape,
      ...getCommand('close'),
      when: WhenExpression.FocusEditorHovers,
    },
  ]
}
