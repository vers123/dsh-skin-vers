import fs from 'node:fs'
import fsp from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { normalizeSkin, publicSkin, readAsset, scanSkins, SkinError } from './lib/skins.mjs'
import { loadSettings, normalizeSettings, saveSettings } from './lib/settings.mjs'
import { exportBundle, parseBundle, writeBundleFiles } from './lib/bundle.mjs'

const PACKAGE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)))
const PACKAGE_MANIFEST = JSON.parse(fs.readFileSync(path.join(PACKAGE_ROOT, 'package.json'), 'utf8'))
const PACKAGE_VERSION = PACKAGE_MANIFEST.version
const BUILTIN_SKINS = path.join(PACKAGE_ROOT, 'skins')
const DSH_HOME = process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
const USER_ROOT = path.join(DSH_HOME, 'skin-vers')
const USER_SKINS = path.join(USER_ROOT, 'skins')
const SETTINGS_FILE = path.join(USER_ROOT, 'settings.json')
const ICON_FILE = path.join(PACKAGE_ROOT, 'icon.png')
const API = '/dsh-skin-vers'
const CACHE_MS = 1500
const MAX_BODY_BYTES = 70 * 1024 * 1024

let scanCache = { at: 0, value: null }
let writeQueue = Promise.resolve()

function scan(force = false) {
  const now = Date.now()
  if (!force && scanCache.value && now - scanCache.at < CACHE_MS) return scanCache.value
  const value = scanSkins({ builtinRoot: BUILTIN_SKINS, userRoot: USER_SKINS })
  scanCache = { at: now, value }
  return value
}

function assetUrl(id, rel) {
  return `${API}/skin/${encodeURIComponent(id)}/${rel.split('/').map(encodeURIComponent).join('/')}`
}

function catalog() {
  const { skins, invalid } = scan()
  const settings = normalizeSettings(loadSettings(SETTINGS_FILE, skins), skins)
  return {
    version: 1,
    packageVersion: PACKAGE_VERSION,
    compat: {
      dsh: PACKAGE_MANIFEST.engines?.dsh ?? null,
    },
    skins: skins.map(skin => publicSkin(skin, assetUrl)),
    invalid,
    active: settings.active,
    settings,
    userSkinsDir: USER_SKINS,
  }
}

function json(res, status, value, headers = {}) {
  const body = JSON.stringify(value)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    ...headers,
  })
  res.end(body)
}

function fail(res, status, message) {
  json(res, status, { ok: false, error: message })
}

function errorStatus(error) {
  return error && Number.isInteger(error.status) ? error.status : 500
}

function httpError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

function enqueue(task) {
  const run = writeQueue.then(task, task)
  writeQueue = run.catch(() => {})
  return run
}

function isLoopbackHost(hostname) {
  return hostname === 'localhost'
    || hostname === '::1'
    || hostname === '0:0:0:0:0:0:0:1'
    || /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname)
}

function localOnly(req) {
  const rawHost = Array.isArray(req.headers.host) ? req.headers.host[0] : req.headers.host
  if (!rawHost) return false
  let hostname
  try {
    hostname = new URL(`http://${rawHost}`).hostname.toLowerCase().replace(/^\[|\]$/g, '')
  } catch {
    return false
  }
  if (!isLoopbackHost(hostname)) return false
  if (String(req.headers['sec-fetch-site'] || '').toLowerCase() === 'cross-site') return false
  const origin = req.headers.origin
  if (origin !== undefined) {
    try {
      if (new URL(origin).host.toLowerCase() !== rawHost.toLowerCase()) return false
    } catch {
      return false
    }
  }
  return true
}

function readBody(req, limit = MAX_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    let settled = false
    const finish = (error, value) => {
      if (settled) return
      settled = true
      if (error) reject(error)
      else resolve(value)
    }
    req.on('data', (chunk) => {
      if (settled) return
      size += chunk.length
      if (size > limit) {
        finish(httpError(413, `request body exceeds ${Math.round(limit / 1024 / 1024)} MiB`))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => finish(null, Buffer.concat(chunks)))
    req.on('error', error => finish(error))
  })
}

async function readJsonBody(req) {
  const body = await readBody(req)
  if (body.length === 0) throw httpError(400, 'request body is empty')
  try {
    return JSON.parse(body.toString('utf8'))
  } catch {
    throw httpError(400, 'request body is not valid JSON')
  }
}

function findSkin(id) {
  return scan().skins.find(skin => skin.id === id) ?? null
}

function handleCatalog(req, res) {
  try {
    json(res, 200, catalog())
  } catch (error) {
    fail(res, 500, error instanceof Error ? error.message : String(error))
  }
}

function handleIcon(req, res) {
  try {
    const bytes = fs.readFileSync(ICON_FILE)
    res.writeHead(200, {
      'content-type': 'image/png',
      'cache-control': 'no-cache',
      'content-length': String(bytes.length),
    })
    res.end(bytes)
  } catch {
    fail(res, 404, 'icon unavailable')
  }
}

function handleSettings(req, res) {
  if (req.method === 'GET') {
    try {
      const { skins } = scan()
      const settings = normalizeSettings(loadSettings(SETTINGS_FILE, skins), skins)
      json(res, 200, { ok: true, settings })
    } catch (error) {
      fail(res, 500, error instanceof Error ? error.message : String(error))
    }
    return
  }
  if (req.method !== 'PUT') {
    fail(res, 405, 'method not allowed')
    return
  }
  if (!localOnly(req)) {
    fail(res, 403, 'settings can only be changed from this machine')
    return
  }
  readJsonBody(req).then((body) => {
    return enqueue(async () => {
      const { skins } = scan()
      if (skins.length === 0) throw httpError(409, 'no skins are installed')
      const settings = await saveSettings(SETTINGS_FILE, body, skins)
      json(res, 200, { ok: true, settings })
    })
  }).catch((error) => {
    fail(res, errorStatus(error), error instanceof Error ? error.message : String(error))
  })
}

function handleAsset(req, res) {
  try {
    const url = new URL(req.url ?? '/', 'http://dsh.invalid')
    const prefix = `${API}/skin/`
    if (!url.pathname.startsWith(prefix)) {
      fail(res, 404, 'not found')
      return
    }
    const segments = url.pathname.slice(prefix.length).split('/')
    let id
    let rel
    try {
      id = decodeURIComponent(segments.shift() ?? '')
      rel = segments.map(segment => decodeURIComponent(segment)).join('/')
    } catch {
      fail(res, 400, 'invalid asset path encoding')
      return
    }
    const skin = findSkin(id)
    if (!skin) {
      fail(res, 404, `unknown skin: ${id}`)
      return
    }
    const asset = readAsset(skin, rel)
    const etag = `"${asset.size}-${Math.round(asset.mtime)}"`
    if (req.headers['if-none-match'] === etag) {
      res.writeHead(304, { etag, 'cache-control': 'no-cache' })
      res.end()
      return
    }
    const headers = {
      'content-type': asset.mime,
      'cache-control': 'no-cache',
      etag,
      'x-content-type-options': 'nosniff',
      'accept-ranges': 'bytes',
    }
    const size = asset.size
    const range = req.headers.range
    if (typeof range === 'string' && range.startsWith('bytes=')) {
      const [startText, endText] = range.slice(6).split('-', 2)
      let start = startText === '' ? null : Number(startText)
      let end = endText === '' || endText === undefined ? null : Number(endText)
      if (start === null && end !== null) {
        start = Math.max(0, size - end)
        end = size - 1
      } else {
        if (start === null || !Number.isFinite(start)) {
          res.writeHead(416, { 'content-range': `bytes */${size}` })
          res.end()
          return
        }
        if (end === null || !Number.isFinite(end) || end >= size) end = size - 1
      }
      if (start < 0 || start >= size || end < start) {
        res.writeHead(416, { 'content-range': `bytes */${size}` })
        res.end()
        return
      }
      const chunks = []
      const stream = fs.createReadStream(asset.abs, { start, end })
      res.writeHead(206, {
        ...headers,
        'content-range': `bytes ${start}-${end}/${size}`,
        'content-length': String(end - start + 1),
      })
      stream.pipe(res)
      stream.on('error', () => { try { res.destroy() } catch {} })
      return
    }
    res.writeHead(200, { ...headers, 'content-length': String(size) })
    const stream = fs.createReadStream(asset.abs)
    stream.pipe(res)
    stream.on('error', () => { try { res.destroy() } catch {} })
  } catch (error) {
    if (error instanceof SkinError) {
      fail(res, 404, error.message)
      return
    }
    fail(res, errorStatus(error), error instanceof Error ? error.message : String(error))
  }
}

function handleExport(req, res) {
  try {
    const url = new URL(req.url ?? '/', 'http://dsh.invalid')
    const id = url.searchParams.get('skin') ?? ''
    const skin = findSkin(id)
    if (!skin) {
      fail(res, 404, `unknown skin: ${id}`)
      return
    }
    const bundle = exportBundle(skin)
    json(res, 200, bundle, {
      'content-disposition': `attachment; filename="${skin.id}.dshskin.json"`,
    })
  } catch (error) {
    fail(res, errorStatus(error), error instanceof Error ? error.message : String(error))
  }
}

function handleImport(req, res) {
  if (!localOnly(req)) {
    fail(res, 403, 'skins can only be imported from this machine')
    return
  }
  const url = new URL(req.url ?? '/', 'http://dsh.invalid')
  const overwrite = url.searchParams.get('overwrite') === '1'
  readBody(req).then((body) => {
    let parsed
    try {
      parsed = parseBundle(body.toString('utf8'))
    } catch (error) {
      throw httpError(400, error instanceof Error ? error.message : String(error))
    }
    const skinId = parsed.skin?.id
    if (typeof skinId !== 'string' || !/^[a-z0-9][a-z0-9-]{0,39}$/.test(skinId)) {
      throw httpError(400, 'bundle skin id is invalid')
    }
    const target = path.join(USER_SKINS, skinId)
    const temp = path.join(USER_SKINS, `.import-${skinId}-${Date.now()}`)
    return enqueue(async () => {
      try {
        await fsp.mkdir(USER_SKINS, { recursive: true })
        writeBundleFiles(temp, parsed)
        const manifest = JSON.parse(await fsp.readFile(path.join(temp, 'skin.json'), 'utf8'))
        normalizeSkin(manifest, { source: 'user', dir: temp, dirName: skinId })
        if (fs.existsSync(target)) {
          if (!overwrite) throw httpError(409, `skin "${skinId}" already exists; confirm overwrite`)
          const trash = path.join(USER_SKINS, `.trash-${skinId}-${Date.now()}`)
          await fsp.rename(target, trash)
          await fsp.rename(temp, target)
          await fsp.rm(trash, { recursive: true, force: true })
        } else {
          await fsp.rename(temp, target)
        }
        scan(true)
        json(res, 200, { ok: true, catalog: catalog() })
      } catch (error) {
        await fsp.rm(temp, { recursive: true, force: true }).catch(() => {})
        throw error
      }
    })
  }).catch((error) => {
    fail(res, errorStatus(error), error instanceof Error ? error.message : String(error))
  })
}

export function apply(ctx) {
  ctx.inject(['webServer'], (web) => {
    const server = web.webServer
    if (!server || typeof server.register !== 'function') {
      console.warn('[dsh-skin-vers] webServer.register is unavailable; host routes are disabled')
      return
    }
    const register = (route) => {
      try {
        return typeof web.effect === 'function'
          ? web.effect(() => server.register(route))
          : server.register(route)
      } catch (error) {
        console.warn(`[dsh-skin-vers] route registration failed: ${route.path}`, error)
        return undefined
      }
    }
    register({ kind: 'exact', path: `${API}/catalog.json`, handler: handleCatalog })
    register({ kind: 'exact', path: `${API}/icon.png`, handler: handleIcon })
    register({ kind: 'exact', path: `${API}/settings.json`, handler: handleSettings })
    register({ kind: 'prefix', path: `${API}/skin`, handler: handleAsset })
    register({ kind: 'exact', path: `${API}/import`, handler: handleImport })
    register({ kind: 'exact', path: `${API}/export`, handler: handleExport })
  })
}
