import { afterEach, test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { exportBundle, parseBundle, writeBundleFiles } from '../lib/bundle.mjs'
import { normalizeSkin } from '../lib/skins.mjs'

const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex')

function tempDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-skin-bundle-'))
  tempDirs.push(dir)
  return dir
}

const tempDirs = []

afterEach(() => {
  for (const dir of tempDirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true })
})

function makeSkin() {
  const root = tempDir()
  const dir = path.join(root, 'demo')
  fs.mkdirSync(path.join(dir, 'assets'), { recursive: true })
  fs.writeFileSync(path.join(dir, 'assets', 'bg.png'), PNG)
  fs.writeFileSync(path.join(dir, 'style.css'), '/* skin */')
  fs.writeFileSync(path.join(dir, 'skin.json'), JSON.stringify({
    format: 1,
    id: 'demo',
    name: { en: 'demo' },
    tokens: { '--dsw-alias-bg-base': { light: '#fff', dark: '#000' } },
    css: 'style.css',
    background: { imageLight: 'assets/bg.png', imageDark: 'assets/bg.png' },
  }))
  return dir
}

test('export/parse/write round-trips a skin', () => {
  const dir = makeSkin()
  const skin = normalizeSkin(JSON.parse(fs.readFileSync(path.join(dir, 'skin.json'), 'utf8')), {
    source: 'builtin',
    dir,
    dirName: 'demo',
  })
  const bundle = exportBundle(skin)
  assert.equal(bundle.format, 'dsh-skin-vers')
  const parsed = parseBundle(JSON.stringify(bundle))
  assert.equal(parsed.skin.id, 'demo')
  assert.equal(parsed.files.length, 2)
  const target = path.join(tempDir(), 'demo')
  writeBundleFiles(target, parsed)
  const restored = normalizeSkin(JSON.parse(fs.readFileSync(path.join(target, 'skin.json'), 'utf8')), {
    source: 'user',
    dir: target,
    dirName: 'demo',
  })
  assert.equal(restored.id, 'demo')
  assert.equal(fs.readFileSync(path.join(target, 'assets', 'bg.png')).equals(PNG), true)
})

test('parseBundle rejects traversal, duplicates and oversize files', () => {
  const base = {
    format: 'dsh-skin-vers',
    version: 1,
    skin: { id: 'demo' },
    files: [{ path: '../x', base64: PNG.toString('base64') }],
  }
  assert.throws(() => parseBundle(base), /segments|relative/)
  assert.throws(() => parseBundle({
    ...base,
    files: [{ path: 'a.png', base64: PNG.toString('base64') }, { path: 'a.png', base64: PNG.toString('base64') }],
  }), /duplicate/)
  assert.throws(() => parseBundle({
    ...base,
    files: [{ path: 'a.png', base64: Buffer.alloc(64).toString('base64') }],
  }, { maxFile: 16 }), /exceeds/)
})

test('exportBundle reports omitted files over the limit', () => {
  const dir = makeSkin()
  const skin = normalizeSkin(JSON.parse(fs.readFileSync(path.join(dir, 'skin.json'), 'utf8')), {
    source: 'builtin',
    dir,
    dirName: 'demo',
  })
  const bundle = exportBundle(skin, { maxFile: 4, maxTotal: 4 })
  assert.equal(bundle.files.length, 0)
  assert.equal(bundle.omitted.length, 2)
})
