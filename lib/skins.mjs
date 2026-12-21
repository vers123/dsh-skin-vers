import fs from 'node:fs'
import path from 'node:path'

export const SKIN_FORMAT = 1
export const MAX_CSS_BYTES = 512 * 1024
export const MAX_ASSET_BYTES = 64 * 1024 * 1024
const ID_RE = /^[a-z0-9][a-z0-9-]{0,39}$/
const TOKEN_RE = /^--dsw-[a-z0-9-]+$/i
const MAX_TOKENS = 300

export class SkinError extends Error {
  constructor(message) {
    super(message)
    this.name = 'SkinError'
  }
}

function assertObject(value, field) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new SkinError(`${field} must be an object`)
  }
}

export function normalizeLocalized(value, field, { allowEmpty = false } = {}) {
  if (typeof value === 'string') {
    const text = value.trim()
    if (allowEmpty && !text) return { en: '' }
    if (!text) throw new SkinError(`${field} must not be empty`)
    return { en: text }
  }
  assertObject(value, field)
  const out = {}
  for (const [lang, text] of Object.entries(value)) {
    if (typeof text !== 'string' || !text.trim()) continue
    out[lang.toLowerCase()] = text.trim()
  }
  if (allowEmpty) {
    if (out.en === undefined) out.en = ''
    return out
  }
  if (!out.en) throw new SkinError(`${field} must include an "en" string`)
  return out
}

export function safeRelPath(value, field) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new SkinError(`${field} must be a non-empty relative path`)
  }
  const normalized = value.replaceAll('\\', '/').replace(/^\.\//, '')
  if (normalized.startsWith('/') || /^[A-Za-z]:/.test(normalized) || normalized.includes('\0')) {
    throw new SkinError(`${field} must be relative to the skin directory`)
  }
  const parts = normalized.split('/')
  if (parts.some(part => part === '' || part === '.' || part === '..')) {
    throw new SkinError(`${field} must not contain empty, "." or ".." segments`)
  }
  return normalized
}

function resolveFile(dir, rel, maxBytes, field) {
  if (typeof dir !== 'string' || !dir) return null
  const abs = path.resolve(dir, rel)
  const inside = path.relative(dir, abs)
  if (inside.startsWith('..') || path.isAbsolute(inside)) {
    throw new SkinError(`${field} escapes the skin directory`)
  }
  let stat
  try {
    stat = fs.statSync(abs)
  } catch {
    throw new SkinError(`${field} does not exist: ${rel}`)
  }
  if (!stat.isFile()) throw new SkinError(`${field} is not a file: ${rel}`)
  const realDir = fs.realpathSync(dir)
  const realFile = fs.realpathSync(abs)
  if (realFile !== realDir && !realFile.startsWith(realDir + path.sep)) {
    throw new SkinError(`${field} escapes the skin directory through a link`)
  }
  if (stat.size > maxBytes) {
    throw new SkinError(`${field} exceeds ${Math.round(maxBytes / 1024)} KiB: ${rel}`)
  }
  return { abs: realFile, rel, size: stat.size, mtime: stat.mtimeMs }
}

function normalizeTokens(value) {
  assertObject(value, 'tokens')
  const entries = Object.entries(value)
  if (entries.length === 0) throw new SkinError('tokens must not be empty')
  if (entries.length > MAX_TOKENS) throw new SkinError(`tokens must contain at most ${MAX_TOKENS} entries`)
  const tokens = {}
  for (const [name, modes] of entries) {
    if (!TOKEN_RE.test(name)) throw new SkinError(`token "${name}" must start with --dsw-`)
    assertObject(modes, `token "${name}"`)
    if (typeof modes.light !== 'string' || !modes.light.trim()
      || typeof modes.dark !== 'string' || !modes.dark.trim()) {
      throw new SkinError(`token "${name}" must map to a { light, dark } pair of strings`)
    }
    if (modes.light.length > 200 || modes.dark.length > 200) {
      throw new SkinError(`token "${name}" value is too long`)
    }
    tokens[name] = { light: modes.light.trim(), dark: modes.dark.trim() }
  }
  return tokens
}

function normalizeBackground(value, dir, referenced) {
  if (value === undefined || value === null) return null
  assertObject(value, 'background')
  const out = {
    imageLight: null,
    imageDark: null,
    video: null,
    opacity: 0.35,
    blur: 0,
  }
  for (const key of ['imageLight', 'imageDark', 'video']) {
    if (value[key] === undefined) continue
    const rel = safeRelPath(value[key], `background.${key}`)
    resolveFile(dir, rel, MAX_ASSET_BYTES, `background.${key}`)
    out[key] = rel
    referenced.add(rel)
  }
  if (!out.imageLight && !out.imageDark && !out.video) {
    throw new SkinError('background must reference an image or video')
  }
  if (value.opacity !== undefined) {
    const opacity = Number(value.opacity)
    if (!Number.isFinite(opacity) || opacity < 0 || opacity > 1) {
      throw new SkinError('background.opacity must be between 0 and 1')
    }
    out.opacity = opacity
  }
  if (value.blur !== undefined) {
    const blur = Number(value.blur)
    if (!Number.isFinite(blur) || blur < 0 || blur > 40) {
      throw new SkinError('background.blur must be between 0 and 40')
    }
    out.blur = blur
  }
  return out
}

function normalizeCharacter(value, dir, referenced) {
  if (value === undefined || value === null) return null
  assertObject(value, 'character')
  if (value.image === undefined) throw new SkinError('character.image is required')
  const rel = safeRelPath(value.image, 'character.image')
  resolveFile(dir, rel, MAX_ASSET_BYTES, 'character.image')
  referenced.add(rel)
  const shape = value.shape === 'rect' ? 'rect' : 'circle'
  const size = value.size === undefined ? 96 : Number(value.size)
  if (!Number.isFinite(size) || size < 32 || size > 256) {
    throw new SkinError('character.size must be between 32 and 256')
  }
  return { image: rel, shape, size: Math.round(size) }
}

export function normalizeSkin(raw, { source = 'builtin', dir, dirName } = {}) {
  assertObject(raw, 'skin.json')
  if (raw.format !== SKIN_FORMAT) throw new SkinError(`skin.json format must be ${SKIN_FORMAT}`)
  const id = String(raw.id ?? dirName ?? '')
  if (!ID_RE.test(id)) throw new SkinError('skin id must match [a-z0-9-]{1,40}')
  const name = normalizeLocalized(raw.name, 'name')
  const description = raw.description === undefined
    ? { en: '' }
    : normalizeLocalized(raw.description, 'description', { allowEmpty: true })
  const referenced = new Set()
  const tokens = normalizeTokens(raw.tokens)
  let icon = null
  if (raw.icon !== undefined) {
    icon = safeRelPath(raw.icon, 'icon')
    resolveFile(dir, icon, MAX_ASSET_BYTES, 'icon')
    referenced.add(icon)
  }
  let css = null
  if (raw.css !== undefined) {
    css = safeRelPath(raw.css, 'css')
    resolveFile(dir, css, MAX_CSS_BYTES, 'css')
    referenced.add(css)
  }
  const background = normalizeBackground(raw.background, dir, referenced)
  const character = normalizeCharacter(raw.character, dir, referenced)
  const options = {
    accent: raw.options?.accent !== false,
    background: raw.options?.background !== false,
    character: raw.options?.character !== false,
    css: raw.options?.css !== false,
  }
  const colorScheme = ['light', 'dark', 'both'].includes(raw.colorScheme) ? raw.colorScheme : 'both'
  let mtime = 0
  for (const rel of [icon, css, background?.imageLight, background?.imageDark, background?.video, character?.image]) {
    if (!rel) continue
    try { mtime = Math.max(mtime, fs.statSync(path.join(dir, rel)).mtimeMs) } catch {}
  }
  try { mtime = Math.max(mtime, fs.statSync(path.join(dir, 'skin.json')).mtimeMs) } catch {}
  return {
    id,
    source,
    dir,
    name,
    description,
    colorScheme,
    tokens,
    icon,
    css,
    background,
    character,
    options,
    referenced,
    mtime,
  }
}

export function scanSkinRoot(root, source) {
  const skins = []
  const invalid = []
  if (!root || !fs.existsSync(root)) return { skins, invalid }
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('.') || entry.name.startsWith('_')) continue
    const dir = path.join(root, entry.name)
    const manifest = path.join(dir, 'skin.json')
    if (!fs.existsSync(manifest)) continue
    try {
      const raw = JSON.parse(fs.readFileSync(manifest, 'utf8'))
      skins.push(normalizeSkin(raw, { source, dir, dirName: entry.name }))
    } catch (error) {
      invalid.push({
        id: entry.name,
        source,
        error: error instanceof Error ? error.message : String(error),
      })
    }
  }
  return { skins, invalid }
}

export function scanSkins({ builtinRoot, userRoot }) {
  const builtin = scanSkinRoot(builtinRoot, 'builtin')
  const user = scanSkinRoot(userRoot, 'user')
  const byId = new Map()
  for (const skin of builtin.skins) byId.set(skin.id, skin)
  for (const skin of user.skins) byId.set(skin.id, skin)
  return {
    skins: [...byId.values()].sort((a, b) => a.id.localeCompare(b.id)),
    invalid: [...builtin.invalid, ...user.invalid],
  }
}

export function detectMime(file, head) {
  if (head.length >= 8 && head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47) return 'image/png'
  if (head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return 'image/jpeg'
  if (head.length >= 6 && head.subarray(0, 3).toString('latin1') === 'GIF') return 'image/gif'
  if (head.length >= 12 && head.subarray(0, 4).toString('latin1') === 'RIFF'
    && head.subarray(8, 12).toString('latin1') === 'WEBP') return 'image/webp'
  if (head.length >= 12 && head.subarray(4, 8).toString('latin1') === 'ftyp') return 'video/mp4'
  if (head.length >= 4 && head[0] === 0x1a && head[1] === 0x45 && head[2] === 0xdf && head[3] === 0xa3) return 'video/webm'
  const text = head.toString('utf8').trimStart().toLowerCase()
  if (text.startsWith('<svg') || (text.startsWith('<?xml') && text.includes('<svg'))) return 'image/svg+xml'
  const ext = path.extname(file).toLowerCase()
  if (ext === '.css') return 'text/css; charset=utf-8'
  if (ext === '.json') return 'application/json; charset=utf-8'
  if (ext === '.js') return 'text/javascript; charset=utf-8'
  if (ext === '.html') return 'text/html; charset=utf-8'
  return 'application/octet-stream'
}

export function readAsset(skin, rel) {
  const safe = safeRelPath(rel, 'asset')
  if (safe === 'skin.json') throw new SkinError('skin.json is not served as an asset')
  const file = resolveFile(skin.dir, safe, MAX_ASSET_BYTES, 'asset')
  const head = Buffer.alloc(512)
  const fd = fs.openSync(file.abs, 'r')
  let bytes = 0
  try { bytes = fs.readSync(fd, head, 0, head.length, 0) } finally { fs.closeSync(fd) }
  return {
    abs: file.abs,
    rel: safe,
    size: file.size,
    mtime: file.mtime,
    mime: detectMime(file.abs, head.subarray(0, bytes)),
  }
}

export function walkSkinFiles(dir, { maxFiles = 200 } = {}) {
  const out = []
  const visit = (current, prefix) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name
      if (entry.isDirectory()) {
        visit(path.join(current, entry.name), rel)
      } else if (entry.isFile()) {
        out.push(rel)
        if (out.length > maxFiles) throw new SkinError(`skin contains more than ${maxFiles} files`)
      }
    }
  }
  visit(dir, '')
  return out.sort()
}

export function publicSkin(skin, assetUrl) {
  const image = skin.background?.imageLight || skin.background?.imageDark || null
  return {
    id: skin.id,
    source: skin.source,
    name: skin.name,
    description: skin.description,
    colorScheme: skin.colorScheme,
    icon: skin.icon ? assetUrl(skin.id, skin.icon) : null,
    preview: image ? assetUrl(skin.id, image) : skin.icon ? assetUrl(skin.id, skin.icon) : null,
    tokens: skin.tokens,
    css: skin.css ? assetUrl(skin.id, skin.css) : null,
    background: skin.background ? {
      imageLight: skin.background.imageLight ? assetUrl(skin.id, skin.background.imageLight) : null,
      imageDark: skin.background.imageDark ? assetUrl(skin.id, skin.background.imageDark) : null,
      video: skin.background.video ? assetUrl(skin.id, skin.background.video) : null,
      opacity: skin.background.opacity,
      blur: skin.background.blur,
    } : null,
    character: skin.character ? {
      image: assetUrl(skin.id, skin.character.image),
      shape: skin.character.shape,
      size: skin.character.size,
    } : null,
    options: skin.options,
    mtime: Math.round(skin.mtime),
  }
}
