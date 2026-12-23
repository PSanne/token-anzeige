import { atom, read, update } from 'claude-code'
import type { Register, SessionContextUsage, SessionRateLimit } from 'claude-code'

import type { Reading } from '../types'

// Schwellen in Prozent Verbrauch: ab WARN gelb, ab KRITISCH rot.
const WARN = 60
const KRITISCH = 80

const reading = atom({ plugin: 'token-anzeige', key: 'reading' } as const, null)

const NAMEN: Record<string, string> = {
  five_hour: '5-Std.-Limit',
  seven_day: 'Wochenlimit',
  spend_limit: 'Ausgabenlimit',
}

const farbe = (percent: number) =>
  percent >= KRITISCH ? 'error' : percent >= WARN ? 'warning' : 'success'

const kurz = (n: number) =>
  n >= 1_000_000
    ? `${(n / 1_000_000).toFixed(1).replace('.', ',')} Mio.`
    : n >= 1000
      ? `${Math.round(n / 1000)}k`
      : `${n}`

const anteil = (r: Reading) =>
  r.tokens === null ? 0 : Math.min(100, Math.round((r.tokens / r.window) * 100))

const messen = (context: SessionContextUsage, rateLimits: SessionRateLimit[]): Reading => ({
  tokens: context.tokens ?? null,
  window: context.window,
  limits: rateLimits.map(l => ({ kind: l.kind, percentUsed: l.percentUsed })),
})

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const result = await next(e)
    const usage = await $.session.usage()
    await update($, reading, () => messen(usage.context, usage.rateLimits))

    return result
  })

  on('session.measure', async ($, e, next) => {
    const vorher = await read($, reading)
    const jetzt = messen(e.context, e.rateLimits)
    await update($, reading, () => jetzt)

    // Nur beim Übergang in den roten Bereich einmal warnen.
    if (anteil(jetzt) >= KRITISCH && (vorher === null || anteil(vorher) < KRITISCH)) {
      $.ui.toast(`Token werden knapp: ${anteil(jetzt)} % des Kontexts belegt`)
    }

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const r = await read($, reading)

    if (e.props.hasSurvey || r === null) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)
    const percent = anteil(r)
    const isTerminal = e.surface === 'terminal'

    return (
      <Box flexDirection="row" flexWrap="wrap" alignItems="center" columnGap={2}>
        {r.tokens === null ? (
          <Text color="success">● Token: warte auf die erste Antwort</Text>
        ) : (
          <Box flexDirection="row" alignItems="center" columnGap={1}>
            <Text color={farbe(percent)} bold>
              ● {kurz(r.tokens)} / {kurz(r.window)} Token ({percent} %)
            </Text>
            <Box
              width={16}
              height={isTerminal ? 1 : 0.3}
              backgroundColor={isTerminal ? 'userMessageBackground' : 'promptBorder'}
            >
              <Box width={`${percent}%`} backgroundColor={farbe(percent)} />
            </Box>
            <Text color={farbe(percent)}>noch {kurz(Math.max(0, r.window - r.tokens))} frei</Text>
          </Box>
        )}
        {r.limits.map(l => (
          <Text color={farbe(l.percentUsed)}>
            {NAMEN[l.kind] ?? l.kind}: {Math.round(l.percentUsed)} %
          </Text>
        ))}
        {percent >= KRITISCH && (
          <Text color="error" bold>
            Tipp: /compact oder neue Session
          </Text>
        )}
      </Box>
    )
  })
}
