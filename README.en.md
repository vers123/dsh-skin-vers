# dsh-skin-vers

English | [中文](README.md)

A **skin studio** for the DeepSeek Harness (DSH) Web UI. It ships two skins with original gradient backdrops and loads user skins from `$DSH_HOME/skin-vers/skins`; switch skins in Settings, tune background image/video, character overlay, opacity and accent color, and import/export a `.dshskin.json` bundle.

> **Project status** This project is public on [GitHub](https://github.com/vers123/dsh-skin-vers), is not published to npm yet, and desktop support is unverified. Built-in skins use original SVG gradient backdrops. The plugin icon uses the original character artwork provided by the project owner and is not covered by MIT; apart from that icon, the previously restricted illustrations, characters and videos are not included in this repository. See [ASSETS.md](ASSETS.md).

## Features

| Capability | Description |
|---|---|
| Two built-in skins | **Nightfall** (dark glass, teal accent) and **Paper Sakura** (warm paper, rose accent); both use original gradient backdrops |
| User skins | Drop-in directories at `$DSH_HOME/skin-vers/skins/<id>/`; a user skin with the same id overrides a built-in one |
| Background | Image or video, adjustable opacity; videos loop muted and pause for `prefers-reduced-motion` or a hidden page |
| Character overlay | User skins may provide an image character at the chat area's bottom-left; toggle and size control; never intercepts clicks |
| Per-skin CSS | Optional `skin.css`, scoped with `body[data-skin-vers="<id>"]` |
| Import / export | One `.dshskin.json` file (JSON + base64 assets) with overwrite confirmation and errors |
| Persistence | Settings live in `$DSH_HOME/skin-vers/settings.json` and survive restarts |
| Safety | Skins are data (JSON + CSS), never executed JS; writes/imports are loopback-only; asset paths reject traversal |

## Preview

Built-in original SVG gradient backdrops (not UI screenshots):

| Nightfall | Paper Sakura |
|---|---|
| ![Nightfall gradient backdrop](skins/nightfall/assets/bg.svg) | ![Paper Sakura gradient backdrop](skins/sakura/assets/bg.svg) |

## Requirements

- DSH **Web** profile (the examples use `plugins`; substitute your profile such as `web`)
- DSH version must satisfy `engines.dsh` (currently `>=0.2.3-0 <0.4.0-0`)
- Use a `pnpm dsh` or `dsh` matching the DSH version; do not mix versions (the compatibility check would misjudge)
- Web only; the `desktop` profile is unverified

## Compatibility and upgrades

| DSH version | Status |
|---|---|
| `0.2.3-alpha.4` | ✅ Verified |
| `0.3.0-rc.4` | ✅ Adapted and tested (theme / slots / locale / webServer surfaces checked) |
| `0.3.0-rc.2` | ✅ Adapted (theme / slots / locale / webServer surfaces checked) |
| `0.3.0-rc.1` | ✅ Adapted (theme / slots / locale / webServer surfaces checked) |
| `>=0.2.3-0 <0.4.0-0` | ✅ Currently allowed |
| `>=0.4.0-0` | ⛔ Blocked by default; widen `engines.dsh` only after adapting |

Host routes, theme tokens, slots and locale are feature-detected with fallbacks; after upgrading DSH, work through [UPGRADING.md](UPGRADING.md) and record changes in [CHANGELOG.md](CHANGELOG.md).

## Install

Install from GitHub into a profile:

```powershell
pnpm dsh plugin --profile plugins add github:vers123/dsh-skin-vers
```

Replace `plugins` with your profile name (for example `web`). Then start that profile and reload the browser with Ctrl+F5:

```powershell
pnpm dsh --profile plugins --no-open
```

Open **Settings → dsh-skin-vers**. To pin a specific revision, append a commit:

```powershell
pnpm dsh plugin --profile plugins add github:vers123/dsh-skin-vers#<commit>
```

> Not published to npm yet. GitHub installs use the JS entrypoints already present in the repository; there is no build step.

### Local development install

To modify the source with hot updates, clone the repository and install it with `link:`:

```powershell
git clone https://github.com/vers123/dsh-skin-vers.git
pnpm dsh plugin --profile plugins add link:<absolute path to the clone>
```

With `link:`, edits to the repository participate in Host recomposition/hot update; reload the page for Client code. If the profile already has a `link:` install, remove it before adding the GitHub version.

## Usage

- **Switch skins**: Settings → dsh-skin-vers → click a skin card.
- **Tune the active skin**: background toggle, opacity, video toggle, character toggle/size, accent color, per-skin CSS.
- **Saving**: auto-save after 250 ms; a failed write rolls back and shows the reason.
- **Import**: pick a `.dshskin.json`; overwriting an existing local id asks first.
- **Export**: exports the active skin; files over 16 MiB are omitted with a notice.
- **User directory**: the settings page shows `$DSH_HOME/skin-vers/skins`; drop a skin folder there and reload.

## Skin directory

```text
$DSH_HOME\skin-vers\skins\<id>\
├─ skin.json
├─ skin.css            # optional
└─ assets/...          # backgrounds, characters
```

Built-in skins live in the plugin's `skins/`; a user skin with the same id wins.

## Skin format

```json
{
  "format": 1,
  "id": "my-skin",
  "name": { "en": "My skin", "zh": "我的皮肤" },
  "description": { "en": "…", "zh": "…" },
  "colorScheme": "both",
  "tokens": {
    "--dsw-alias-bg-base": { "light": "rgba(247,241,232,.55)", "dark": "rgba(27,21,20,.55)" },
    "--dsw-alias-brand-primary": { "light": "#c2627a", "dark": "#e8a0b4" }
  },
  "css": "skin.css",
  "background": {
    "imageLight": "assets/bg.webp",
    "imageDark": "assets/bg-dark.webp",
    "video": "assets/loop.mp4",
    "opacity": 0.3,
    "blur": 0
  },
  "character": { "image": "assets/character.png", "shape": "circle", "size": 96 },
  "options": { "accent": true, "background": true, "character": true, "css": true }
}
```

| Field | Required | Meaning |
|---|---|---|
| `format` | yes | `1` |
| `id` | yes | `[a-z0-9-]{1,40}`, unique in the catalog |
| `name` / `description` | `name` | String or `{ "en": "…", "zh": "…" }`; `name.en` is required |
| `tokens` | yes | `--dsw-*` → `{ light, dark }` string pairs; prefer `--dsw-alias-*` |
| `css` | no | Relative path, ≤ 512 KiB |
| `background` | no | `imageLight` / `imageDark` / `video`, opacity 0–1, blur 0–40 px |
| `character` | no | `image`, `shape` (`circle` / `rect`), `size` (32–256) |
| `options` | no | Which controls the settings page shows; all default to on |

Asset paths are relative to the skin directory and must not contain `..`; a single asset may be up to 64 MiB. Example `skin.css`:

```css
body[data-skin-vers="my-skin"] ::selection {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 30%, transparent);
}
```

## Import / export

`.dshskin.json`:

```json
{
  "format": "dsh-skin-vers",
  "version": 1,
  "skin": { "format": 1, "id": "my-skin", "name": { "en": "My skin" } },
  "files": [{ "path": "assets/bg.webp", "base64": "…" }],
  "omitted": []
}
```

- Bundle ≤ 48 MiB, single file ≤ 16 MiB; for large videos, copy the file into the user skin directory instead.
- Import writes into a temporary directory, validates, then swaps atomically; overwrite requires confirmation.

## Architecture

| Part | Responsibility |
|---|---|
| `index.js` + `lib/*` | Scan built-in and user skins, validate `skin.json`, settings storage, asset routes, import/export |
| `client.js` | Fetch catalog/settings, apply colors through `ctx.theme.overrideTokens()`, inject skin CSS, background layer and `shell.overlay` character, register the `settings.section` page |
| `skins/` | Built-in skins and artwork |
| `$DSH_HOME/skin-vers/` | User skins and `settings.json` |

Host routes (DSH session authentication by default):

```text
GET  /dsh-skin-vers/catalog.json
GET  /dsh-skin-vers/icon.png
GET  /dsh-skin-vers/skin/<id>/<path>
GET  /dsh-skin-vers/settings.json
PUT  /dsh-skin-vers/settings.json      # loopback only
POST /dsh-skin-vers/import             # loopback only
GET  /dsh-skin-vers/export?skin=<id>
```

## Development

```powershell
node --test tests
node --check index.js
node --check client.js
npm pack --dry-run
```

Design, phases and acceptance criteria: [PLAN.md](PLAN.md). References:

- [DSH theme package](https://github.com/deepseek-ai/deepseek-harness/tree/master/packages/client/ui-theme)
- [DSH plugin development guide](https://deepseek-harness.github.io/deepseek-harness/develop/basic/)
- [Bloom](https://github.com/webkubor/dsh-bloom-theme) / [Pixel UI](https://github.com/zhang66633/dsh-pixel-ui) / [dsh-skins](https://github.com/iasiv5/dsh-skins)

## Security and limitations

- Only this plugin's JS runs; skin files are JSON/CSS data.
- Settings writes and imports accept `127.0.0.1` / `localhost` / `[::1]` only and reject cross-site markers.
- Asset routes enforce directory boundaries and symlink checks, and detect MIME from file headers.
- Deep CSS depends on DSH components/selectors and may break on upgrades; the core palette only uses the 14 `--dsw-alias-*` tokens.
- Background video and large images cost GPU/bandwidth; video is off by default.
- Web only; desktop is unverified.

## Credits

- [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) and [Cordis](https://github.com/cordiverse/cordis)
- Built-in backdrops are original project assets; the plugin icon is character artwork provided by the project owner; see [ASSETS.md](ASSETS.md)
- Token design follows DSH `ui-theme` and existing community themes

## License

Code, built-in SVG backdrops and documentation are released under [MIT](LICENSE). The plugin icon `icon.png` is not covered by MIT; see [LICENSE](LICENSE) and [ASSETS.md](ASSETS.md).
