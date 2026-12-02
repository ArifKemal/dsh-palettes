# dsh-palettes

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

36 selectable color themes for the DeepSeek Harness Web UI: 6 base palettes, 10 sky-gradient palettes from one day of light, and 20 textured-gradient palettes. Pick one under **Settings → General → Palette**; the empty row opens a searchable picker with tabs for each group.

![Palette row in Settings](docs/screenshot-row.png)

![Palette picker modal](docs/screenshot-modal.jpg)

## What it does

- Applies a full theme token set (`--dsw-alias-*`) — surface, layer, overlay, borders, brand accent, primary/secondary text, sidebar.
- Sky palettes: 04:58 → 23:30, ten states of one day (astronomical dawn to midnight).
- Texture palettes: 20 gradient cards with procedural effects (hatching, ASCII, Bayer dither, CRT scanlines…). The texture itself is not rendered; each card's five legend hex stops derive light and dark theme tokens at runtime.
- Status colors (error/success/warning) are left untouched. The choice is stored in `localStorage`; "Default" removes the custom token layer.

## Install

### From the DSH plugin market

In DSH: **Plugins → Discover → Add index source**, then add:

```
https://raw.githubusercontent.com/ArifKemal/dsh-palettes/main/index.json
```

Install **Sky & Texture Palettes** from the list.

### From GitHub with the CLI

```
dsh plugin --profile web add github:ArifKemal/dsh-palettes
```

The repository root is the plugin bundle (`package.json` with `dsh.bundle.patch`, `index.js`, `client.js`, `cordis.patch.yml`).

### Local development

Link the folder as a local bundle in your DSH profile, rebuild/reload, and open Settings → General. There is no build step: `client.js` is a single ES module loaded by the client module loader.

Run the palette test suite (stub DSH context, 36 palettes, token audit):

```
npm test
```

The preview grid in `docs/palettes-preview.png` shows the light and dark token sets for all 20 texture palettes.

## Compatibility and permissions

- DSH Web UI. No host-side effects: `apply()` in `index.js` is empty; all work happens in the browser.
- No network requests, no filesystem access, no credentials. Only `localStorage` key `dsh.palettes.selected`.
- Light and dark variants are derived per palette; secondary text keeps WCAG AA contrast (≥ 4.5:1) and accents stay ≥ 4.5:1 against their surface.

## Structure

| Path | Role |
|---|---|
| `client.js` | Settings row, picker modal, 36 palettes, token derivation |
| `index.js` | Host half (empty) |
| `cordis.patch.yml` | Bundle registration |
| `docs/DETAIL.md` | Palette list, derivation and verification notes |
| `docs/palettes-preview.png` | Light/dark preview of the 20 texture palettes |
| `test/plugin-test.mjs` | Stub-context test: 36 palettes, tokens, picker behavior |
| `index.json` | DSH plugin market index (format 1) |

## License

MIT. Palette color data originates from public X posts by [@ercankeskinx](https://x.com/ercankeskinx/status/2127653673090359747) and [@heydamir](https://x.com/heydamir/status/2127852614994075657); the code and token derivation are original.

This project authorizes [DSH Plugin](https://dsh-plugin.org/) to list this repository and display its plugin information.
