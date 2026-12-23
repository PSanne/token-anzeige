# token-anzeige

Ein Plugin für Claude Code, das den Token-Verbrauch als Ampel über dem Eingabefeld anzeigt: belegte und freie Token im Kontextfenster und, sofern verfügbar, die 5-Stunden- und Wochenlimits.

| Verbrauch | Farbe |
|---|---|
| unter 60 % | grün |
| 60 bis 79 % | gelb |
| ab 80 % | rot, mit Hinweis |

Die Schwellen stehen als `WARN` und `KRITISCH` in `hooks/register.tsx`.

## Installation

Im Terminal in Claude Code:

```
/plugin install token-anzeige --marketplace PSanne/token-anzeige
```

In der Desktop-App: auf das + neben dem Eingabefeld klicken, dann Plugins, „Add marketplace" mit `PSanne/token-anzeige`, danach „Add plugin".
