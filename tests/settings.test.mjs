import { afterEach, test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { defaultPrefs, loadSettings, normalizeSettings, saveSettings } from '../lib/settings.mjs'

const skins = [{
  id: 'demo',
  background: { opacity: 0.4 },
  character: { size: 120 },
  css: 'style.css',
  options: { background: true, character: true, css: true },
}]

const tempDirs = []

function tempDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-skin-settings-'))
  tempDirs.push(dir)
  return dir
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true })
})

test('defaults and normalization clamp values', () => {
  const prefs = defaultPrefs(skins[0])
  assert.deepEqual(prefs, {
    background: true,
    opacity: 0.4,
    video: false,
    character: true,
    characterSize: 120,
    accent: '',
    css: true,
  })
  const settings = normalizeSettings({
    active: 'missing',
    perSkin: { demo: { opacity: 4, characterSize: 999, accent: '#ABCDEF', video: true } },
  }, skins)
  assert.equal(settings.active, 'demo')
  assert.equal(settings.perSkin.demo.opacity, 1)
  assert.equal(settings.perSkin.demo.characterSize, 256)
  assert.equal(settings.perSkin.demo.accent, '#abcdef')
  assert.equal(settings.perSkin.demo.video, true)
})

test('load falls back to defaults for missing or broken files', () => {
  const dir = tempDir()
  const file = path.join(dir, 'settings.json')
  assert.equal(loadSettings(file, skins).active, 'demo')
  fs.writeFileSync(file, '{broken')
  assert.equal(loadSettings(file, skins).active, 'demo')
})

test('saveSettings writes atomically and loads back', async () => {
  const dir = tempDir()
  const file = path.join(dir, 'settings.json')
  const saved = await saveSettings(file, { active: 'demo', perSkin: { demo: { opacity: 0.75 } } }, skins)
  assert.equal(saved.perSkin.demo.opacity, 0.75)
  const loaded = loadSettings(file, skins)
  assert.equal(loaded.perSkin.demo.opacity, 0.75)
  assert.equal(fs.existsSync(`${file}.tmp-${process.pid}-${Date.now()}`), false)
})
