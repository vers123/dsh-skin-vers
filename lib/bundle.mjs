import fs from 'node:fs'
import path from 'node:path'
import { MAX_ASSET_BYTES, safeRelPath, walkSkinFiles } from './skins.mjs'

export const BUNDLE_FORMAT = 'dsh-skin-vers'
export const BUNDLE_VERSION = 1
export const MAX_BUNDLE_BYTES = 48 * 1024 * 1024
export const MAX_BUNDLE_FILE_BYTES = 16 * 1024 * 1024

export function skinToJson(skin) {
  const background = skin.background ? {
    ...(skin.background.imageLight ? { imageLight: skin.background.imageLight } : {}),
    ...(skin.background.imageDark ? { imageDark: skin.background.imageDark } : {}),
    ...(skin.background.video ? { video: skin.background.video } : {}),
    opacity: skin.background.opacity,
    blur: skin.background.blur,
  } : null
  return {
    format: 1,
    id: skin.id,
    name: skin.name,
    description: skin.description,
    colorScheme: skin.colorScheme,
    tokens: skin.tokens,
    ...(skin.icon ? { icon: skin.icon } : {}),
    ...(skin.css ? { css: skin.css } : {}),
    ...(background ? { background } : {}),
    ...(skin.character ? { character: skin.character } : {}),
    options: skin.options,
  }
}

export function exportBundle(skin, limits = {}) {
  const maxTotal = limits.maxTotal ?? MAX_BUNDLE_BYTES
  const maxFile = limits.maxFile ?? MAX_BUNDLE_FILE_BYTES
  const files = []
  const omitted = []
  let total = 0
  for (const rel of walkSkinFiles(skin.dir)) {
    if (rel === 'skin.json') continue
    const abs = path.join(skin.dir, rel)
    const stat = fs.statSync(abs)
    if (stat.size > maxFile || total + stat.size > maxTotal) {
      omitted.push(rel)
      continue
    }
    files.push({ path: rel, base64: fs.readFileSync(abs).toString('base64') })
    total += stat.size
  }
  return {
    format: BUNDLE_FORMAT,
    version: BUNDLE_VERSION,
    skin: skinToJson(skin),
    files,
    omitted,
    totalBytes: total,
  }
}

export function parseBundle(input, limits = {}) {
  const maxTotal = limits.maxTotal ?? MAX_BUNDLE_BYTES
  const maxFile = limits.maxFile ?? MAX_BUNDLE_FILE_BYTES
  const raw = typeof input === 'string' ? JSON.parse(input) : input
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('bundle must be a JSON object')
  }
  if (raw.format !== BUNDLE_FORMAT) throw new Error(`bundle format must be "${BUNDLE_FORMAT}"`)
  if (raw.version !== BUNDLE_VERSION) throw new Error(`bundle version must be ${BUNDLE_VERSION}`)
  if (!raw.skin || typeof raw.skin !== 'object' || Array.isArray(raw.skin)) {
    throw new Error('bundle.skin must be an object')
  }
  if (!Array.isArray(raw.files)) throw new Error('bundle.files must be an array')
  if (raw.files.length > 200) throw new Error('bundle contains more than 200 files')
  const seen = new Set()
  const files = []
  let total = 0
  for (const entry of raw.files) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      throw new Error('bundle file entries must be objects')
    }
    const rel = safeRelPath(entry.path, 'bundle file path')
    if (rel === 'skin.json') throw new Error('bundle files must not include skin.json')
    if (seen.has(rel)) throw new Error(`duplicate bundle file: ${rel}`)
    seen.add(rel)
    if (typeof entry.base64 !== 'string') throw new Error(`bundle file has no base64: ${rel}`)
    const bytes = Buffer.from(entry.base64, 'base64')
    if (bytes.length === 0) throw new Error(`bundle file is empty: ${rel}`)
    if (bytes.length > maxFile) throw new Error(`bundle file exceeds ${maxFile} bytes: ${rel}`)
    total += bytes.length
    if (total > maxTotal) throw new Error(`bundle exceeds ${maxTotal} bytes`)
    files.push({ path: rel, bytes })
  }
  return { skin: raw.skin, files, totalBytes: total }
}

export function writeBundleFiles(dir, parsed) {
  fs.mkdirSync(dir, { recursive: true })
  for (const file of parsed.files) {
    const abs = path.resolve(dir, file.path)
    const rel = path.relative(dir, abs)
    if (rel.startsWith('..') || path.isAbsolute(rel)) throw new Error(`bundle path escapes target: ${file.path}`)
    fs.mkdirSync(path.dirname(abs), { recursive: true })
    fs.writeFileSync(abs, file.bytes)
  }
  fs.writeFileSync(path.join(dir, 'skin.json'), `${JSON.stringify(parsed.skin, null, 2)}\n`, 'utf8')
}

export function maxAssetBytes() {
  return MAX_ASSET_BYTES
}
