import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

import { apply } from '../index.js'

const manifest = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'))

function mount() {
  const routes = new Map()
  const web = {
    effect(callback) {
      const dispose = callback()
      return typeof dispose === 'function' ? dispose : () => {}
    },
    webServer: {
      register(route) {
        routes.set(`${route.kind}:${route.path}`, route)
        return () => routes.delete(`${route.kind}:${route.path}`)
      },
    },
  }
  apply({
    inject(_deps, callback) { callback(web) },
  })
  return routes
}

function fakeResponse() {
  return {
    status: 0,
    headers: {},
    body: '',
    writeHead(status, headers) {
      this.status = status
      this.headers = headers ?? {}
    },
    end(body) { this.body = body ?? '' },
    destroy() {},
  }
}

test('host exposes catalog and settings routes', () => {
  const routes = mount()
  const catalogRoute = routes.get('exact:/dsh-skin-vers/catalog.json')
  assert.ok(catalogRoute)
  const res = fakeResponse()
  catalogRoute.handler({ method: 'GET', url: '/dsh-skin-vers/catalog.json', headers: {} }, res)
  assert.equal(res.status, 200)
  const catalog = JSON.parse(res.body)
  assert.equal(catalog.version, 1)
  assert.equal(catalog.packageVersion, manifest.version)
  assert.equal(catalog.compat.dsh, manifest.engines.dsh)
  assert.deepEqual(catalog.skins.map(skin => skin.id).sort(), ['nightfall', 'sakura'])
  assert.ok(['nightfall', 'sakura'].includes(catalog.active))
  assert.ok(catalog.settings.perSkin[catalog.active])
  assert.ok(catalog.skins[0].tokens['--dsw-alias-bg-base'].light)

  const settingsRoute = routes.get('exact:/dsh-skin-vers/settings.json')
  assert.ok(settingsRoute)
  const settingsRes = fakeResponse()
  settingsRoute.handler({ method: 'GET', url: '/dsh-skin-vers/settings.json', headers: {} }, settingsRes)
  assert.equal(settingsRes.status, 200)
  const settings = JSON.parse(settingsRes.body)
  assert.equal(settings.ok, true)
  assert.equal(settings.settings.active, catalog.active)

  const iconRoute = routes.get('exact:/dsh-skin-vers/icon.png')
  assert.ok(iconRoute)
  const iconRes = fakeResponse()
  iconRoute.handler({ method: 'GET', url: '/dsh-skin-vers/icon.png', headers: {} }, iconRes)
  assert.equal(iconRes.status, 200)
  assert.equal(iconRes.headers['content-type'], 'image/png')
  assert.ok(iconRes.body.length > 1000)
})
