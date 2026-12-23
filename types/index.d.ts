export type Limit = { kind: string; percentUsed: number }
export type Reading = { tokens: number | null; window: number; limits: Limit[] }

declare module 'claude-code' {
  interface PluginState {
    'token-anzeige': { reading: Reading | null }
  }
}
