import fs from 'node:fs'
import path from 'node:path'

export const SETTINGS_VERSION = 1

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function numberOf(value, fallback) {
  const number = Number(value)
  return Number.isFinite(number) ? number : fallback
}

export function defaultPrefs(skin) {
  const background = skin.background
  return {
    background: background !== null && skin.options.background,
    opacity: background?.opacity ?? 0.35,
    video: false,
    character: skin.character !== null && skin.options.character,
    characterSize: skin.character?.size ?? 96,
    accent: '',
    css: skin.css !== null && skin.options.css,
  }
}

export function normalizeSettings(raw, skins) {
  const source = raw && typeof raw === 'object' ? raw : {}
  const byId = new Map(skins.map(skin => [skin.id, skin]))
  const active = byId.has(source.active) ? source.active : (skins[0]?.id ?? '')
  const perSkin = {}
  for (const skin of skins) {
    const input = source.perSkin?.[skin.id] ?? {}
    const fallback = defaultPrefs(skin)
    perSkin[skin.id] = {
      background: typeof input.background === 'boolean' ? input.background : fallback.background,
      opacity: clamp(numberOf(input.opacity, fallback.opacity), 0, 1),
      video: typeof input.video === 'boolean' ? input.video : fallback.video,
      character: typeof input.character === 'boolean' ? input.character : fallback.character,
      characterSize: Math.round(clamp(numberOf(input.characterSize, fallback.characterSize), 32, 256)),
      accent: typeof input.accent === 'string' && /^#[0-9a-f]{6}$/i.test(input.accent)
        ? input.accent.toLowerCase()
        : '',
      css: typeof input.css === 'boolean' ? input.css : fallback.css,
    }
  }
  return { version: SETTINGS_VERSION, active, perSkin }
}

export function loadSettings(file, skins) {
  try {
    const raw = JSON.parse(fs.readFileSync(file, 'utf8'))
    return normalizeSettings(raw, skins)
  } catch {
    return normalizeSettings({}, skins)
  }
}

export async function saveSettings(file, next, skins) {
  const settings = normalizeSettings(next, skins)
  await fs.promises.mkdir(path.dirname(file), { recursive: true })
  const tmp = `${file}.tmp-${process.pid}-${Date.now()}`
  await fs.promises.writeFile(tmp, `${JSON.stringify(settings, null, 2)}\n`, 'utf8')
  await fs.promises.rename(tmp, file)
  return settings
}

export function settingsPath(home) {
  return path.join(home, 'skin-vers', 'settings.json')
}
