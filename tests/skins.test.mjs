import { afterEach, test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { normalizeSkin, readAsset, safeRelPath, scanSkins } from '../lib/skins.mjs'

const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex')

function tempDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-skin-'))
  tempDirs.push(dir)
  return dir
}

const tempDirs = []

afterEach(() => {
  for (const dir of tempDirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true })
})

function writeSkin(root, id, extra = {}) {
  const dir = path.join(root, id)
  fs.mkdirSync(path.join(dir, 'assets'), { recursive: true })
  fs.writeFileSync(path.join(dir, 'assets', 'bg.png'), PNG)
  fs.writeFileSync(path.join(dir, 'style.css'), 'body { color: var(--dsw-alias-label-primary); }')
  const manifest = {
    format: 1,
    id,
    name: { en: id, zh: id },
    description: { en: 'test', zh: '测试' },
    tokens: {
      '--dsw-alias-bg-base': { light: '#ffffff', dark: '#000000' },
    },
    css: 'style.css',
    background: { imageLight: 'assets/bg.png', imageDark: 'assets/bg.png', opacity: 0.3 },
    character: { image: 'assets/bg.png', shape: 'circle', size: 96 },
    ...extra,
  }
  fs.writeFileSync(path.join(dir, 'skin.json'), JSON.stringify(manifest))
  return dir
}

test('normalizeSkin accepts a minimal skin', () => {
  const root = tempDir()
  const dir = writeSkin(root, 'demo')
  const skin = normalizeSkin(JSON.parse(fs.readFileSync(path.join(dir, 'skin.json'), 'utf8')), {
    source: 'builtin',
    dir,
    dirName: 'demo',
  })
  assert.equal(skin.id, 'demo')
  assert.equal(skin.background.opacity, 0.3)
  assert.equal(skin.character.size, 96)
  assert.equal(skin.referenced.has('assets/bg.png'), true)
})

test('normalizeSkin rejects bad ids, bare token values and traversal', () => {
  const root = tempDir()
  const base = {
    format: 1,
    name: { en: 'x' },
    tokens: { '--dsw-alias-bg-base': { light: '#fff', dark: '#000' } },
  }
  const dir = path.join(root, 'x')
  fs.mkdirSync(dir, { recursive: true })
  assert.throws(() => normalizeSkin({ ...base, id: 'Bad_ID' }, { dir, dirName: 'Bad_ID' }), /skin id/)
  assert.throws(() => normalizeSkin({ ...base, id: 'x', tokens: { '--dsw-x': { light: '#fff' } } }, { dir, dirName: 'x' }), /\{ light, dark \}/)
  assert.throws(() => safeRelPath('../x', 'x'), /segments|relative/)
  assert.throws(() => safeRelPath('a/../b', 'x'), /segments|relative/)
})

test('scanSkins lets a user skin override a builtin skin', () => {
  const builtin = tempDir()
  const user = tempDir()
  writeSkin(builtin, 'demo')
  writeSkin(user, 'demo', { name: { en: 'user demo' } })
  const result = scanSkins({ builtinRoot: builtin, userRoot: user })
  assert.equal(result.skins.length, 1)
  assert.equal(result.skins[0].source, 'user')
  assert.equal(result.skins[0].name.en, 'user demo')
})

test('scanSkins reports invalid skins without throwing', () => {
  const builtin = tempDir()
  const dir = path.join(builtin, 'broken')
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'skin.json'), '{not json')
  const result = scanSkins({ builtinRoot: builtin, userRoot: path.join(builtin, 'missing') })
  assert.equal(result.skins.length, 0)
  assert.equal(result.invalid.length, 1)
})

test('readAsset detects png and refuses skin.json / traversal', () => {
  const root = tempDir()
  const dir = writeSkin(root, 'demo')
  const skin = normalizeSkin(JSON.parse(fs.readFileSync(path.join(dir, 'skin.json'), 'utf8')), {
    source: 'builtin',
    dir,
    dirName: 'demo',
  })
  const asset = readAsset(skin, 'assets/bg.png')
  assert.equal(asset.mime, 'image/png')
  assert.throws(() => readAsset(skin, 'skin.json'), /not served/)
  assert.throws(() => readAsset(skin, '../x'), /segments|relative/)
})
