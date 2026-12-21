import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { scanSkins } from '../lib/skins.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))

test('package keeps the DSH compatibility gate and bundle wiring', () => {
  assert.equal(manifest.engines.dsh, '>=0.2.3-0 <0.4.0-0')
  assert.equal(manifest.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(manifest.dsh.client.platform, 'web')
  assert.ok(manifest.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-theme'))
  assert.ok(manifest.dsh.client.inject.includes('@deepseek-ai/dsh-client-locale'))
})

test('compatibility, upgrade and changelog documents ship with the package', () => {
  for (const file of ['UPGRADING.md', 'CHANGELOG.md', 'README.md', 'README.en.md']) {
    assert.ok(manifest.files.includes(file), `${file} must be in files`)
    assert.ok(fs.existsSync(path.join(ROOT, file)), `${file} must exist`)
  }
})

test('locale dictionaries and built-in token shape stay in sync', () => {
  const zh = JSON.parse(fs.readFileSync(path.join(ROOT, 'locale', 'zh.json'), 'utf8'))
  const en = JSON.parse(fs.readFileSync(path.join(ROOT, 'locale', 'en.json'), 'utf8'))
  assert.deepEqual(Object.keys(zh.meta).sort(), Object.keys(en.meta).sort())
  assert.equal(zh.meta.title, 'dsh-skin-vers')
  assert.equal(en.meta.title, 'dsh-skin-vers')

  const { skins, invalid } = scanSkins({
    builtinRoot: path.join(ROOT, 'skins'),
    userRoot: path.join(ROOT, 'none'),
  })
  assert.equal(invalid.length, 0)
  assert.deepEqual(skins.map(skin => skin.id).sort(), ['nightfall', 'sakura'])
  for (const skin of skins) {
    for (const [name, value] of Object.entries(skin.tokens)) {
      assert.ok(name.startsWith('--dsw-'), `${skin.id}: ${name} is not a --dsw-* token`)
      assert.equal(typeof value.light, 'string')
      assert.equal(typeof value.dark, 'string')
    }
  }
})
