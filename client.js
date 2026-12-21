window.__ModuleLoader__.load({
  id: '@vers123/dsh-skin-vers',
  factory(require) {
    const React = require('react')
    const { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } = React
    const h = React.createElement

    const API = '/dsh-skin-vers'
    const SOURCE = '@vers123/dsh-skin-vers'
    const NS = 'skin-vers'

    const EN = {
      nav: 'dsh-skin-vers',
      title: 'dsh-skin-vers',
      subtitle: 'Switch between bundled and local skins. Each skin follows the light or dark scheme.',
      active: 'Active',
      builtin: 'Built-in',
      user: 'Local',
      background: 'Background',
      video: 'Use video background',
      opacity: 'Background opacity',
      character: 'Character overlay',
      characterSize: 'Character size',
      accent: 'Accent color',
      resetAccent: 'Reset accent',
      css: 'Skin CSS',
      import: 'Import skin',
      export: 'Export active skin',
      saved: 'Saved',
      saving: 'Saving…',
      saveFailed: 'Could not save settings',
      imported: 'Skin imported',
      noSkins: 'No skins are installed.',
      userDir: 'Local skins directory',
      copy: 'Copy',
      copied: 'Copied',
      loading: 'Loading skins…',
      unavailable: 'The skin host is unavailable.',
      retry: 'Retry',
      invalid: 'Skipped invalid skins',
      confirmOverwrite: 'A local skin with this id already exists. Replace it?',
      exportOmitted: 'Some files were too large to export; copy them manually.',
      importFailed: 'Import failed',
      noBackground: 'This skin has no background.',
      noCharacter: 'This skin has no character.',
      preview: 'Preview',
      advanced: 'Advanced',
    }

    const ZH = {
      nav: 'dsh-skin-vers',
      title: 'dsh-skin-vers',
      subtitle: '在内置与本地皮肤之间切换；每套皮肤会跟随宿主的浅色/深色模式。',
      active: '当前',
      builtin: '内置',
      user: '本地',
      background: '背景',
      video: '使用视频背景',
      opacity: '背景透明度',
      character: '角色浮层',
      characterSize: '角色大小',
      accent: '强调色',
      resetAccent: '重置强调色',
      css: '皮肤 CSS',
      import: '导入皮肤',
      export: '导出当前皮肤',
      saved: '已保存',
      saving: '保存中…',
      saveFailed: '设置保存失败',
      imported: '皮肤已导入',
      noSkins: '还没有安装任何皮肤。',
      userDir: '本地皮肤目录',
      copy: '复制',
      copied: '已复制',
      loading: '正在加载皮肤…',
      unavailable: '皮肤宿主接口不可用。',
      retry: '重试',
      invalid: '已跳过无效皮肤',
      confirmOverwrite: '本地已有同 id 皮肤，覆盖它吗？',
      exportOmitted: '部分文件过大未导出，请手动复制。',
      importFailed: '导入失败',
      noBackground: '这套皮肤没有背景。',
      noCharacter: '这套皮肤没有角色。',
      preview: '预览',
      advanced: '高级',
    }

    const STYLE = `
#dsh-skin-vers-bg{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden;background:transparent}
#dsh-skin-vers-bg .dsv-bg-media{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:var(--dsv-bg-opacity,.35);filter:blur(var(--dsv-bg-blur,0px));transform:scale(1.03);transition:opacity .25s ease}
#dsh-skin-vers-bg .dsv-bg-light{display:block}
#dsh-skin-vers-bg .dsv-bg-dark{display:none}
body[data-ds-dark-theme] #dsh-skin-vers-bg .dsv-bg-light{display:none}
body[data-ds-dark-theme] #dsh-skin-vers-bg .dsv-bg-dark{display:block}
#dsh-skin-vers-bg .dsv-bg-video{display:none}
#dsh-skin-vers-bg.dsv-video .dsv-bg-image{display:none!important}
#dsh-skin-vers-bg.dsv-video .dsv-bg-video{display:block}
.dsv-character{position:fixed;right:24px;bottom:24px;z-index:60;pointer-events:none;filter:drop-shadow(0 10px 24px rgba(0,0,0,.35))}
.dsv-character img{display:block;object-fit:cover;user-select:none;-webkit-user-drag:none}
.dsv-page{display:flex;flex-direction:column;gap:12px;width:100%;max-width:760px;box-sizing:border-box;padding:14px 16px 16px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-overlay);box-shadow:0 6px 18px rgba(0,0,0,.18);color:var(--dsw-alias-label-primary)}
.dsv-page h2{margin:0;font-size:16px;line-height:1.35;font-weight:600}
.dsv-page p{margin:0;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.5}
.dsv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}
.dsv-card{position:relative;display:flex;flex-direction:column;gap:0;padding:0;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:inherit;text-align:left;cursor:pointer;overflow:hidden;font:inherit}
.dsv-card:hover{border-color:var(--dsw-alias-border-l2)}
.dsv-card.dsv-active{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 1px var(--dsw-alias-brand-primary)}
.dsv-thumb{height:72px;background-size:cover;background-position:center;background-color:var(--dsw-alias-bg-layer-2);position:relative}
.dsv-thumb::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 45%,rgba(0,0,0,.35) 100%)}
.dsv-card-body{padding:7px 9px 9px;display:flex;flex-direction:column;gap:3px}
.dsv-card-title{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12.5px;font-weight:600}
.dsv-card-desc{font-size:11px;line-height:1.4;color:var(--dsw-alias-label-secondary);min-height:30px}
.dsv-badge{font-size:10px;line-height:1;padding:2px 5px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);white-space:nowrap}
.dsv-card.dsv-active .dsv-badge{background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-base)}
.dsv-panel{display:flex;flex-direction:column;gap:8px;padding:10px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-layer-1)}
.dsv-panel-title{font-size:12.5px;font-weight:600;letter-spacing:.02em}
.dsv-options{display:flex;flex-direction:column;gap:8px}
.dsv-group{display:flex;flex-direction:column;gap:0}
.dsv-group-title{padding:2px 0 3px;margin-bottom:1px;border-bottom:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary);font-size:10.5px;font-weight:600;letter-spacing:.06em}
.dsv-row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:28px;padding:4px 0;font-size:12px}
.dsv-row + .dsv-row{border-top:1px solid color-mix(in srgb, var(--dsw-alias-border-l1) 60%, transparent)}
.dsv-row-label{display:flex;flex-direction:column;gap:1px;flex:1;min-width:0;font-size:12px}
.dsv-row-label small{color:var(--dsw-alias-label-secondary);font-size:10.5px}
.dsv-control{display:flex;align-items:center;gap:6px;flex:0 0 auto}
.dsv-value-wrap{display:inline-flex;align-items:center;gap:2px;flex:0 0 auto}
.dsv-number{width:44px;box-sizing:border-box;padding:1px 4px;border:1px solid var(--dsw-alias-border-l1);border-radius:5px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:inherit;font-size:11px;line-height:16px;text-align:right;font-variant-numeric:tabular-nums;appearance:textfield}
.dsv-number:focus{outline:1px solid var(--dsw-alias-brand-primary);outline-offset:0;border-color:var(--dsw-alias-brand-primary)}
.dsv-number::-webkit-outer-spin-button,.dsv-number::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
.dsv-unit{min-width:10px;color:var(--dsw-alias-label-secondary);font-size:10.5px}
.dsv-switch{width:32px;height:18px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);padding:2px;cursor:pointer;display:flex;align-items:center;transition:background .15s ease,border-color .15s ease}
.dsv-switch span{display:block;width:12px;height:12px;border-radius:50%;background:var(--dsw-alias-label-secondary);transition:transform .15s ease,background .15s ease}
.dsv-switch.dsv-on{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary)}
.dsv-switch.dsv-on span{transform:translateX(14px);background:var(--dsw-alias-bg-base)}
.dsv-slider{width:150px;max-width:42vw;height:14px;accent-color:var(--dsw-alias-brand-primary)}
.dsv-color{width:32px;height:24px;padding:0;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;background:transparent;cursor:pointer}
.dsv-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:26px;padding:3px 9px;border-radius:6px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;cursor:pointer}
.dsv-btn:hover{border-color:var(--dsw-alias-border-l2)}
.dsv-btn.dsv-primary{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-base)}
.dsv-btn:disabled{opacity:.55;cursor:not-allowed}
.dsv-actions{display:flex;flex-wrap:wrap;gap:6px}
.dsv-footer{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:8px;border-top:1px solid var(--dsw-alias-border-l1)}
.dsv-status{font-size:11px}
.dsv-note{font-size:11px;line-height:1.45;color:var(--dsw-alias-label-secondary);word-break:break-all}
.dsv-path{font-family:var(--dsw-font-markdown-code-block,ui-monospace,monospace);font-size:10.5px;line-height:1.4;color:var(--dsw-alias-label-secondary);word-break:break-all}
.dsv-error{padding:8px 10px;border:1px solid var(--dsw-alias-state-error-primary);border-radius:6px;color:var(--dsw-alias-state-error-primary);font-size:11px;line-height:1.45}
.dsv-ok{color:var(--dsw-alias-state-success-primary);font-size:11px}
.dsv-muted{color:var(--dsw-alias-label-secondary)}
.dsv-spacer{flex:1}
@media (max-width:520px){
  .dsv-grid{grid-template-columns:1fr}
  .dsv-row{align-items:flex-start;flex-direction:column;gap:4px}
  .dsv-control{width:100%}
  .dsv-slider{width:100%}
  .dsv-page{padding:10px 12px 12px}
}
`

    function createStore(initial) {
      let state = initial
      const listeners = new Set()
      return {
        get: () => state,
        set: (next) => {
          state = typeof next === 'function' ? next(state) : next
          for (const listener of listeners) {
            try { listener() } catch (error) { console.error(error) }
          }
        },
        subscribe: (listener) => {
          listeners.add(listener)
          return () => listeners.delete(listener)
        },
      }
    }

    function useStore(store) {
      return useSyncExternalStore(store.subscribe, store.get, store.get)
    }

    async function requestJson(url, options) {
      const response = await fetch(url, {
        credentials: 'same-origin',
        cache: 'no-store',
        ...options,
      })
      const text = await response.text()
      let data = null
      try { data = text ? JSON.parse(text) : null } catch { data = null }
      if (!response.ok) {
        const error = new Error((data && data.error) || `HTTP ${response.status}`)
        error.status = response.status
        throw error
      }
      return data
    }

    function errorMessage(error) {
      return error instanceof Error ? error.message : String(error)
    }

    function findSkin(catalog, id) {
      if (!catalog || !Array.isArray(catalog.skins)) return null
      return catalog.skins.find(skin => skin.id === id) ?? catalog.skins[0] ?? null
    }

    function prefsOf(state, skin) {
      if (!skin) return null
      return state.settings?.perSkin?.[skin.id] ?? null
    }

    function mergedTokens(skin, prefs) {
      const tokens = {}
      for (const [name, value] of Object.entries(skin.tokens || {})) {
        if (value && typeof value.light === 'string' && typeof value.dark === 'string') {
          tokens[name] = { light: value.light, dark: value.dark }
        }
      }
      if (prefs?.accent && /^#[0-9a-f]{6}$/i.test(prefs.accent)) {
        tokens['--dsw-alias-brand-primary'] = { light: prefs.accent, dark: prefs.accent }
      }
      return tokens
    }

    function createActions(ctx, store) {
      let themeDisposer = null
      let tokenFallbackEl = null
      let cssEl = null
      let styleEl = null
      let bgEl = null
      let bgLight = null
      let bgDark = null
      let bgVideo = null
      let savedBodyBackground = null
      let savedHtmlBackground = null
      let saveTimer = null
      let disposed = false
      let reduceMotion = false
      let mediaQuery = null
      let visibilityHandler = null

      function ensureGlobalStyle() {
        if (styleEl) return
        styleEl = document.createElement('style')
        styleEl.id = 'dsh-skin-vers-style'
        styleEl.textContent = STYLE
        document.head.appendChild(styleEl)
      }

      function removeGlobalStyle() {
        if (styleEl) styleEl.remove()
        styleEl = null
      }

      function ensureBg() {
        if (bgEl) return
        bgEl = document.createElement('div')
        bgEl.id = 'dsh-skin-vers-bg'
        bgEl.dataset.dshSkinVers = 'background'
        bgLight = document.createElement('img')
        bgLight.className = 'dsv-bg-media dsv-bg-image dsv-bg-light'
        bgLight.alt = ''
        bgLight.draggable = false
        bgDark = document.createElement('img')
        bgDark.className = 'dsv-bg-media dsv-bg-image dsv-bg-dark'
        bgDark.alt = ''
        bgDark.draggable = false
        bgVideo = document.createElement('video')
        bgVideo.className = 'dsv-bg-media dsv-bg-video'
        bgVideo.muted = true
        bgVideo.loop = true
        bgVideo.playsInline = true
        bgVideo.autoplay = true
        bgVideo.setAttribute('aria-hidden', 'true')
        bgEl.append(bgLight, bgDark, bgVideo)
        document.body.insertBefore(bgEl, document.body.firstChild)
        mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
        reduceMotion = mediaQuery.matches
        const onChange = () => { reduceMotion = mediaQuery.matches; syncVideoPlayback() }
        if (typeof mediaQuery.addEventListener === 'function') mediaQuery.addEventListener('change', onChange)
        else if (typeof mediaQuery.addListener === 'function') mediaQuery.addListener(onChange)
        bgEl.__dsvMediaQuery = mediaQuery
        bgEl.__dsvMediaListener = onChange
        visibilityHandler = () => syncVideoPlayback()
        document.addEventListener('visibilitychange', visibilityHandler)
      }

      function syncVideoPlayback() {
        if (!bgVideo) return
        const state = store.get()
        const skin = findSkin(state.catalog, state.settings?.active)
        const prefs = prefsOf(state, skin)
        const shouldPlay = Boolean(skin?.background?.video && prefs?.background && prefs?.video)
          && !reduceMotion
          && document.visibilityState !== 'hidden'
        if (shouldPlay) {
          const promise = bgVideo.play()
          if (promise && typeof promise.catch === 'function') promise.catch(() => {})
        } else {
          try { bgVideo.pause() } catch {}
        }
      }

      function setBodyBackground(active) {
        if (active) {
          if (savedBodyBackground === null) savedBodyBackground = document.body.style.background
          if (savedHtmlBackground === null) savedHtmlBackground = document.documentElement.style.background
          document.body.style.background = 'transparent'
          document.documentElement.style.background = 'transparent'
          document.body.classList.add('dsv-skin-active')
        } else {
          document.body.style.background = savedBodyBackground ?? ''
          document.documentElement.style.background = savedHtmlBackground ?? ''
          savedBodyBackground = null
          savedHtmlBackground = null
          document.body.classList.remove('dsv-skin-active')
        }
      }

      function applyBackground(skin, prefs) {
        ensureBg()
        if (!skin?.background || !prefs?.background) {
          bgEl.style.display = 'none'
          setBodyBackground(false)
          try { bgVideo.pause() } catch {}
          return
        }
        bgEl.style.display = 'block'
        setBodyBackground(true)
        const opacity = Number.isFinite(prefs.opacity) ? Math.min(1, Math.max(0, prefs.opacity)) : 0.35
        bgEl.style.setProperty('--dsv-bg-opacity', String(opacity))
        bgEl.style.setProperty('--dsv-bg-blur', `${Number(skin.background.blur) || 0}px`)
        const light = skin.background.imageLight || skin.background.imageDark || ''
        const dark = skin.background.imageDark || skin.background.imageLight || ''
        if (light) bgLight.src = light
        else bgLight.removeAttribute('src')
        if (dark) bgDark.src = dark
        else bgDark.removeAttribute('src')
        const useVideo = Boolean(skin.background.video && prefs.video)
        bgEl.classList.toggle('dsv-video', useVideo)
        if (useVideo) {
          if (bgVideo.getAttribute('src') !== skin.background.video) bgVideo.src = skin.background.video
          bgVideo.loop = true
          bgVideo.muted = true
          syncVideoPlayback()
        } else {
          try { bgVideo.pause() } catch {}
          bgVideo.removeAttribute('src')
          bgVideo.load()
        }
      }

      function applyCss(skin, prefs) {
        if (cssEl) { cssEl.remove(); cssEl = null }
        if (!skin?.css || !prefs?.css) return
        cssEl = document.createElement('link')
        cssEl.rel = 'stylesheet'
        cssEl.href = `${skin.css}${skin.css.includes('?') ? '&' : '?'}v=${skin.mtime ?? 0}`
        cssEl.dataset.dshSkinVers = 'css'
        document.head.appendChild(cssEl)
      }

      function clearThemeLayer() {
        if (themeDisposer) {
          try { themeDisposer() } catch {}
          themeDisposer = null
        }
        if (tokenFallbackEl) {
          tokenFallbackEl.remove()
          tokenFallbackEl = null
        }
      }

      function applyTokenFallback(tokens) {
        const light = []
        const dark = []
        for (const [name, value] of Object.entries(tokens)) {
          light.push(`  ${name}: ${value.light};`)
          dark.push(`  ${name}: ${value.dark};`)
        }
        tokenFallbackEl = document.createElement('style')
        tokenFallbackEl.id = 'dsh-skin-vers-tokens'
        tokenFallbackEl.textContent = `:root {\n${light.join('\n')}\n}\nbody[data-ds-dark-theme] {\n${dark.join('\n')}\n}`
        document.head.appendChild(tokenFallbackEl)
      }

      function applyTheme(skin, prefs) {
        clearThemeLayer()
        if (!skin) return
        const tokens = mergedTokens(skin, prefs)
        if (ctx.theme && typeof ctx.theme.overrideTokens === 'function') {
          try {
            themeDisposer = ctx.theme.overrideTokens(SOURCE, tokens)
            return
          } catch (error) {
            // Keep the skin usable if the official token API changes.
            console.warn('[dsh-skin-vers] theme.overrideTokens failed; using CSS fallback', error)
          }
        }
        applyTokenFallback(tokens)
      }

      function applyAll() {
        if (disposed) return
        const state = store.get()
        const skin = findSkin(state.catalog, state.settings?.active)
        const prefs = prefsOf(state, skin)
        ensureGlobalStyle()
        if (!skin) {
          applyTheme(null, null)
          applyCss(null, null)
          applyBackground(null, null)
          delete document.body.dataset.skinVers
          return
        }
        document.body.dataset.skinVers = skin.id
        applyTheme(skin, prefs)
        applyCss(skin, prefs)
        applyBackground(skin, prefs)
      }

      function cleanup() {
        disposed = true
        if (saveTimer) clearTimeout(saveTimer)
        clearThemeLayer()
        if (cssEl) cssEl.remove()
        cssEl = null
        if (bgEl) {
          try { bgVideo.pause() } catch {}
          const query = bgEl.__dsvMediaQuery
          const listener = bgEl.__dsvMediaListener
          if (query && listener) {
            if (typeof query.removeEventListener === 'function') query.removeEventListener('change', listener)
            else if (typeof query.removeListener === 'function') query.removeListener(listener)
          }
          bgEl.remove()
          bgEl = null
        }
        if (visibilityHandler) document.removeEventListener('visibilitychange', visibilityHandler)
        visibilityHandler = null
        setBodyBackground(false)
        delete document.body.dataset.skinVers
        removeGlobalStyle()
      }

      async function load() {
        ensureGlobalStyle()
        store.set({ ...store.get(), status: 'loading', error: '' })
        try {
          const catalog = await requestJson(`${API}/catalog.json`)
          const settings = catalog.settings
          store.set({
            ...store.get(),
            status: 'ready',
            catalog,
            settings,
            error: '',
            savedAt: 0,
            message: '',
          })
          applyAll()
        } catch (error) {
          store.set({ ...store.get(), status: 'error', error: errorMessage(error) })
        }
      }

      function scheduleSave() {
        if (saveTimer) clearTimeout(saveTimer)
        store.set({ ...store.get(), saving: true, message: '' })
        saveTimer = setTimeout(() => { save() }, 250)
      }

      async function save() {
        if (disposed) return
        const state = store.get()
        if (!state.settings) return
        try {
          const result = await requestJson(`${API}/settings.json`, {
            method: 'PUT',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(state.settings),
          })
          store.set({
            ...store.get(),
            settings: result.settings,
            saving: false,
            savedAt: Date.now(),
            error: '',
          })
          applyAll()
        } catch (error) {
          store.set({ ...store.get(), saving: false, error: `${errorMessage(error)}` })
        }
      }

      function setActive(id) {
        const state = store.get()
        if (!state.settings) return
        const settings = { ...state.settings, active: id }
        store.set({ ...state, settings, message: '' })
        applyAll()
        scheduleSave()
      }

      function setPref(skinId, key, value) {
        const state = store.get()
        if (!state.settings) return
        const perSkin = {
          ...state.settings.perSkin,
          [skinId]: { ...state.settings.perSkin?.[skinId], [key]: value },
        }
        const settings = { ...state.settings, perSkin }
        store.set({ ...state, settings, message: '' })
        applyAll()
        scheduleSave()
      }

      async function importText(text, overwrite = false) {
        const result = await requestJson(`${API}/import${overwrite ? '?overwrite=1' : ''}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: text,
        })
        if (result?.catalog) {
          store.set({
            ...store.get(),
            status: 'ready',
            catalog: result.catalog,
            settings: result.catalog.settings,
            error: '',
            message: 'imported',
          })
          applyAll()
        }
        return result
      }

      async function exportSkin(id) {
        return await requestJson(`${API}/export?skin=${encodeURIComponent(id)}`)
      }

      function dispose() {
        cleanup()
      }

      return {
        load,
        setActive,
        setPref,
        importText,
        exportSkin,
        applyAll,
        dispose,
      }
    }

    function useLocaleRevision(ctx) {
      return useSyncExternalStore(
        (listener) => {
          try { return ctx.locale.subscribe(listener) } catch { return () => {} }
        },
        () => {
          try { return ctx.locale.getSnapshot().revision } catch { return 0 }
        },
        () => 0,
      )
    }

    function bindTranslator(ctx) {
      try {
        if (ctx.locale && typeof ctx.locale.bind === 'function') return ctx.locale.bind(NS)
      } catch {}
      return key => key
    }

    function Switch({ checked, onChange, label }) {
      return h('button', {
        type: 'button',
        role: 'switch',
        'aria-checked': checked,
        'aria-label': label,
        className: `dsv-switch${checked ? ' dsv-on' : ''}`,
        onClick: () => onChange(!checked),
      }, h('span', null))
    }

    function NumberField({ value, min, max, unit, label, onCommit }) {
      const [text, setText] = useState(String(value))
      const [focused, setFocused] = useState(false)
      useEffect(() => {
        if (!focused) setText(String(value))
      }, [value, focused])
      const commit = (raw) => {
        const parsed = Number(raw)
        if (raw === '' || !Number.isFinite(parsed)) {
          setText(String(value))
          return
        }
        const clamped = Math.min(max, Math.max(min, Math.round(parsed)))
        setText(String(clamped))
        onCommit(clamped)
      }
      return h('span', { className: 'dsv-value-wrap' },
        h('input', {
          className: 'dsv-number',
          type: 'number',
          min,
          max,
          step: 1,
          value: text,
          'aria-label': label,
          onFocus: () => setFocused(true),
          onChange: (event) => {
            const next = event.target.value
            setText(next)
            const parsed = Number(next)
            if (next !== '' && Number.isFinite(parsed) && parsed >= min && parsed <= max) {
              onCommit(Math.round(parsed))
            }
          },
          onBlur: (event) => {
            setFocused(false)
            commit(event.target.value)
          },
          onKeyDown: (event) => {
            if (event.key === 'Enter') event.currentTarget.blur()
          },
        }),
        unit ? h('span', { className: 'dsv-unit' }, unit) : null,
      )
    }

    function Row({ label, hint, children }) {
      return h('div', { className: 'dsv-row' },
        h('div', { className: 'dsv-row-label' }, h('span', null, label), hint ? h('small', null, hint) : null),
        children,
      )
    }

    function SkinIcon(props) {
      const size = Number(props?.size) || 18
      return h('img', {
        src: `${API}/icon.png`,
        width: size,
        height: size,
        alt: '',
        draggable: false,
        'aria-hidden': 'true',
        style: { display: 'block', borderRadius: '50%', objectFit: 'cover' },
      })
    }

    function Character({ store }) {
      const state = useStore(store)
      const skin = findSkin(state.catalog, state.settings?.active)
      const prefs = prefsOf(state, skin)
      const size = Math.min(256, Math.max(32, Number(prefs?.characterSize) || skin?.character?.size || 96))
      const [left, setLeft] = useState(null)
      useEffect(() => {
        let frame = 0
        const update = () => {
          const widthHandle = document.querySelector('[data-width-handle="left"]')
          const chat = document.querySelector('[data-conversation-scroll]')
          const next = widthHandle
            ? Math.max(16, Math.round(widthHandle.getBoundingClientRect().left - size - 12))
            : chat
              ? Math.max(16, Math.round(chat.getBoundingClientRect().left + 16))
              : null
          setLeft(previous => previous === next ? previous : next)
        }
        const schedule = () => {
          if (typeof requestAnimationFrame === 'function') {
            cancelAnimationFrame(frame)
            frame = requestAnimationFrame(update)
          } else {
            update()
          }
        }
        schedule()
        window.addEventListener('resize', schedule)
        const timer = setInterval(schedule, 1000)
        return () => {
          clearInterval(timer)
          window.removeEventListener('resize', schedule)
          if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(frame)
        }
      }, [size])
      if (!skin?.character || !prefs?.character) return null
      return h('div', {
        className: 'dsv-character',
        'aria-hidden': 'true',
        style: {
          left: left === null ? undefined : `${left}px`,
          right: left === null ? '24px' : 'auto',
          bottom: '24px',
        },
      },
        h('img', {
          src: skin.character.image,
          alt: '',
          draggable: false,
          style: {
            width: `${size}px`,
            height: `${size}px`,
            borderRadius: skin.character.shape === 'circle' ? '50%' : '16px',
          },
        }),
      )
    }

    function SkinSection({ store, ctx, actions }) {
      useLocaleRevision(ctx)
      const t = bindTranslator(ctx)
      const state = useStore(store)
      const [busy, setBusy] = useState(false)
      const [localError, setLocalError] = useState('')
      const fileRef = useRef(null)
      const catalog = state.catalog
      const skin = findSkin(catalog, state.settings?.active)
      const prefs = prefsOf(state, skin)
      const msg = (key) => (t && t(key)) || key

      const copyDir = useCallback(async () => {
        const dir = catalog?.userSkinsDir || ''
        if (!dir) return
        try {
          await navigator.clipboard.writeText(dir)
          setLocalError('')
        } catch {
          setLocalError(dir)
        }
      }, [catalog])

      const onImport = useCallback(async (file) => {
        if (!file) return
        setBusy(true)
        setLocalError('')
        try {
          const text = await file.text()
          try {
            await actions.importText(text, false)
          } catch (error) {
            if (error?.status === 409 && window.confirm(msg('confirmOverwrite'))) {
              await actions.importText(text, true)
            } else {
              throw error
            }
          }
        } catch (error) {
          setLocalError(`${msg('importFailed')}: ${errorMessage(error)}`)
        } finally {
          setBusy(false)
          if (fileRef.current) fileRef.current.value = ''
        }
      }, [actions])

      const onExport = useCallback(async () => {
        if (!skin) return
        setBusy(true)
        setLocalError('')
        try {
          const bundle = await actions.exportSkin(skin.id)
          const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' })
          const url = URL.createObjectURL(blob)
          const anchor = document.createElement('a')
          anchor.href = url
          anchor.download = `${skin.id}.dshskin.json`
          document.body.appendChild(anchor)
          anchor.click()
          anchor.remove()
          setTimeout(() => URL.revokeObjectURL(url), 10_000)
          if (Array.isArray(bundle.omitted) && bundle.omitted.length > 0) {
            setLocalError(msg('exportOmitted'))
          }
        } catch (error) {
          setLocalError(errorMessage(error))
        } finally {
          setBusy(false)
        }
      }, [actions, skin])

      if (state.status === 'loading') {
        return h('div', { className: 'dsv-page' },
          h('h2', null, msg('nav')),
          h('p', { className: 'dsv-muted' }, msg('loading')),
        )
      }

      if (state.status === 'error') {
        return h('div', { className: 'dsv-page' },
          h('h2', null, msg('nav')),
          h('div', { className: 'dsv-error' }, `${msg('unavailable')} ${state.error || ''}`),
          h('div', { className: 'dsv-actions' },
            h('button', { type: 'button', className: 'dsv-btn dsv-primary', onClick: () => actions.load() }, msg('retry')),
          ),
        )
      }

      if (!catalog || !Array.isArray(catalog.skins) || catalog.skins.length === 0) {
        return h('div', { className: 'dsv-page' },
          h('h2', null, msg('nav')),
          h('p', { className: 'dsv-muted' }, msg('noSkins')),
        )
      }

      const groupRows = (title, rows) => rows.length > 0 ? { title, rows } : null
      const renderOption = (key, label, control) => h(Row, { key, label }, control)
      const opacityPercent = Math.round((prefs?.opacity ?? 0.35) * 100)
      const characterSize = Number(prefs?.characterSize) || skin?.character?.size || 96

      const backgroundRows = []
      if (skin?.background && skin.options?.background) {
        backgroundRows.push(renderOption('background', msg('background'), h(Switch, {
          checked: Boolean(prefs?.background),
          onChange: value => actions.setPref(skin.id, 'background', value),
          label: msg('background'),
        })))
        backgroundRows.push(renderOption('opacity', msg('opacity'), h('div', { className: 'dsv-control' },
          h('input', {
            className: 'dsv-slider',
            type: 'range',
            min: 0,
            max: 100,
            value: opacityPercent,
            onChange: event => actions.setPref(skin.id, 'opacity', Number(event.target.value) / 100),
            'aria-label': msg('opacity'),
          }),
          h(NumberField, {
            value: opacityPercent,
            min: 0,
            max: 100,
            unit: '%',
            label: msg('opacity'),
            onCommit: value => actions.setPref(skin.id, 'opacity', value / 100),
          }),
        )))
        if (skin.background.video) {
          backgroundRows.push(renderOption('video', msg('video'), h(Switch, {
            checked: Boolean(prefs?.video),
            onChange: value => actions.setPref(skin.id, 'video', value),
            label: msg('video'),
          })))
        }
      }

      const characterRows = []
      if (skin?.character && skin.options?.character) {
        characterRows.push(renderOption('character', msg('character'), h(Switch, {
          checked: Boolean(prefs?.character),
          onChange: value => actions.setPref(skin.id, 'character', value),
          label: msg('character'),
        })))
        characterRows.push(renderOption('characterSize', msg('characterSize'), h('div', { className: 'dsv-control' },
          h('input', {
            className: 'dsv-slider',
            type: 'range',
            min: 32,
            max: 256,
            value: characterSize,
            onChange: event => actions.setPref(skin.id, 'characterSize', Number(event.target.value)),
            'aria-label': msg('characterSize'),
          }),
          h(NumberField, {
            value: characterSize,
            min: 32,
            max: 256,
            unit: 'px',
            label: msg('characterSize'),
            onCommit: value => actions.setPref(skin.id, 'characterSize', value),
          }),
        )))
      }

      const advancedRows = []
      if (skin?.options?.accent) {
        advancedRows.push(renderOption('accent', msg('accent'), h('div', { className: 'dsv-control' },
          h('input', {
            className: 'dsv-color',
            type: 'color',
            value: prefs?.accent || '#5eead4',
            onChange: event => actions.setPref(skin.id, 'accent', event.target.value),
            'aria-label': msg('accent'),
          }),
          h('button', {
            type: 'button',
            className: 'dsv-btn',
            onClick: () => actions.setPref(skin.id, 'accent', ''),
            disabled: !prefs?.accent,
          }, msg('resetAccent')),
        )))
      }
      if (skin?.css && skin.options?.css) {
        advancedRows.push(renderOption('css', msg('css'), h(Switch, {
          checked: Boolean(prefs?.css),
          onChange: value => actions.setPref(skin.id, 'css', value),
          label: msg('css'),
        })))
      }

      const groups = [
        groupRows(msg('background'), backgroundRows),
        groupRows(msg('character'), characterRows),
        groupRows(msg('advanced'), advancedRows),
      ].filter(Boolean)

      const error = localError || (state.error ? `${msg('saveFailed')}: ${state.error}` : '')
      const status = state.saving
        ? msg('saving')
        : state.message === 'imported'
          ? msg('imported')
        : state.savedAt
          ? msg('saved')
          : ''

      return h('div', { className: 'dsv-page' },
        h('div', null,
          h('h2', null, msg('title')),
          h('p', null, msg('subtitle')),
        ),
        h('div', { className: 'dsv-grid' },
          catalog.skins.map(item => h('button', {
            key: item.id,
            type: 'button',
            className: `dsv-card${item.id === skin?.id ? ' dsv-active' : ''}`,
            onClick: () => actions.setActive(item.id),
            'aria-pressed': item.id === skin?.id,
          },
          h('div', {
            className: 'dsv-thumb',
            style: item.preview ? { backgroundImage: `url("${item.preview}")` } : undefined,
          }),
          h('div', { className: 'dsv-card-body' },
            h('div', { className: 'dsv-card-title' },
              h('span', null, item.name?.zh || item.name?.en || item.id),
              h('span', { className: 'dsv-badge' }, item.id === skin?.id ? msg('active') : (item.source === 'user' ? msg('user') : msg('builtin'))),
            ),
            h('div', { className: 'dsv-card-desc' }, item.description?.zh || item.description?.en || ''),
          ),
          )),
        ),
        skin ? h('div', { className: 'dsv-panel' },
          h('div', { className: 'dsv-panel-title' }, skin.name?.zh || skin.name?.en || skin.id),
          groups.length > 0 ? h('div', { className: 'dsv-options' },
            groups.map(group => h('div', { key: group.title, className: 'dsv-group' },
              h('div', { className: 'dsv-group-title' }, group.title),
              group.rows,
            )),
          ) : h('p', { className: 'dsv-muted' }, msg('preview')),
          error ? h('div', { className: 'dsv-error' }, error) : null,
          h('div', { className: 'dsv-footer' },
            h('div', { className: 'dsv-actions' },
              h('button', { type: 'button', className: 'dsv-btn dsv-primary', disabled: busy, onClick: () => fileRef.current?.click() }, msg('import')),
              h('button', { type: 'button', className: 'dsv-btn', disabled: busy, onClick: onExport }, msg('export')),
              h('input', {
                ref: fileRef,
                type: 'file',
                accept: '.json,.dshskin.json,application/json',
                style: { display: 'none' },
                onChange: event => onImport(event.target.files?.[0]),
              }),
            ),
            status ? h('span', { className: `dsv-status ${state.saving ? 'dsv-muted' : 'dsv-ok'}` }, status) : null,
          ),
        ) : null,
        catalog.userSkinsDir ? h('div', { className: 'dsv-panel' },
          h('div', { className: 'dsv-row' },
            h('div', { className: 'dsv-row-label' },
              h('span', null, msg('userDir')),
              h('small', { className: 'dsv-path' }, catalog.userSkinsDir),
            ),
            h('button', { type: 'button', className: 'dsv-btn', onClick: copyDir }, msg('copy')),
          ),
        ) : null,
        Array.isArray(catalog.invalid) && catalog.invalid.length > 0 ? h('div', { className: 'dsv-panel' },
          h('div', { className: 'dsv-panel-title' }, msg('invalid')),
          catalog.invalid.map((entry, index) => h('div', { key: `${entry.id}-${index}`, className: 'dsv-note' },
            `${entry.id} (${entry.source}): ${entry.error}`,
          )),
        ) : null,
      )
    }

    return {
      inject: ['theme', 'slots', 'locale'],
      apply(ctx) {
        const store = createStore({
          status: 'loading',
          catalog: null,
          settings: null,
          error: '',
          message: '',
          saving: false,
          savedAt: 0,
        })
        const actions = createActions(ctx, store)

        if (ctx.locale && typeof ctx.locale.register === 'function') {
          ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }))
        }
        ctx.effect(() => () => actions.dispose())

        if (ctx.slots && typeof ctx.slots.inject === 'function' && typeof ctx.slots.register === 'function') {
          try {
            ctx.slots.inject('settings.section', () => ctx.slots.register({
              name: 'settings.section',
              id: 'skin-vers',
              order: 30,
              label: () => bindTranslator(ctx)('nav'),
            }, function SkinSectionWrapper() {
              return h(SkinSection, { store, ctx, actions })
            }))

            ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
              name: 'settings.section.icon',
              id: 'skin-vers',
              order: 30,
            }, SkinIcon))

            ctx.slots.inject('shell.overlay', () => ctx.slots.register({
              name: 'shell.overlay',
              id: 'skin-vers-character',
              order: 90,
            }, function CharacterWrapper() {
              return h(Character, { store })
            }))
          } catch (error) {
            console.warn('[dsh-skin-vers] slot registration failed; the settings page may be unavailable', error)
          }
        } else {
          console.warn('[dsh-skin-vers] slots service is unavailable; the settings page is disabled')
        }

        actions.load()
      },
    }
  },
})
