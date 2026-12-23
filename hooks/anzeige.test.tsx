import { expect, test } from 'claude-code/testing'

for (const [tokens, color] of [[20_000, 'success'], [130_000, 'warning'], [170_000, 'error']] as const) {
  test(`${tokens} Token werden ${color} angezeigt`, async ($, on) => {
    on('state.get', () => ({
      value: { value: { tokens, window: 200_000, limits: [] }, version: 1 },
    }))

    for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
      const ui = await $.ui.mount({
        plugin: 'token-anzeige',
        component: 'AbovePrompt',
        surface,
        props: {
          hasSurvey: false,
          isCollapsed: false,
          isWorking: false,
          maxRows: 10,
          bodyColumns: 100,
          scroll: { offset: 0, bodyRows: 10 },
          view: {},
        },
      })
      const row = await ui.find({ type: 'Text', text: /●/ })
      expect(row?.props.color).toBe(color)
      await ui.unmount()
    }
  })
}
