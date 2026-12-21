# 升级与兼容性

> **当前验证版本：DSH `0.2.3-alpha.4`、`0.3.0-rc.1`、`0.3.0-rc.2` 与 `0.3.0-rc.4`（Web profile）**
>
> 本项目使用 `engines.dsh: ">=0.2.3-0 <0.4.0-0"` 作为兼容闸门：允许 0.2.x / 0.3.x，**默认拦截 0.4 及以后**，直到在新版本上完成验收并显式放宽。

## 兼容矩阵

| DSH 版本 | 状态 | 说明 |
|---|---|---|
| `0.2.3-alpha.4` | ✅ 已验证 | 历史基线 |
| `0.3.0-rc.4` | ✅ 已适配并实测 | theme / slots / locale / webServer 接口已核对（当前版本） |
| `0.3.0-rc.2` | ✅ 已适配 | theme / slots / locale / webServer 接口已核对 |
| `0.3.0-rc.1` | ✅ 已适配 | theme / slots / locale / webServer 接口已核对 |
| `>=0.2.3-0 <0.4.0-0` | ✅ 当前允许 | 0.2.x / 0.3.x；升级后仍建议跑一遍验收 |
| `>=0.4.0-0` | ⛔ 默认拦截 | 视为未验证；完成适配后修改 `package.json` 的 `engines.dsh` |

## 参考验证组合（非安装依赖）

`dsh-skin-vers` 可独立安装。以下插件是维护者在本机 `plugins` profile 中一起验证过的组合；升级时先看它们的官方仓库是否已经适配，官方已适配就不要在本地重写。

| 插件 | 上游仓库 | 参考版本 | 适配策略 |
|---|---|---|---|
| `dsh-context` | [bowenliang123/dsh-context](https://github.com/bowenliang123/dsh-context) | `0.98.0`（官方 `main`） | 仓库自带 `engines.dsh`、`dsh.compatibility` 与 `docs/compatibility.md`；先 pull、`pnpm install --no-runtime && pnpm build`；官方已支持就不改代码 |
| `dsh-whale-widget` | [MeterorNOX/DeepSeek-Balance-Whale-Widget](https://github.com/MeterorNOX/DeepSeek-Balance-Whale-Widget) | `0.4.3` + 本地 DSH 适配 | 以官方分支为准；它是 DOM 兼容层，若官方未适配再基于该仓库做 `adapt/dsh-x.y.z` |
| `dsh-skin-vers` | [vers123/dsh-skin-vers](https://github.com/vers123/dsh-skin-vers) | `0.1.4`（本仓库） | 本文档；代码内有 theme/slots/locale/webServer 降级保护 |

统一规则：

1. **先官方仓库**：`git fetch && git status`，确认上游是否已声明支持新 DSH；
2. **官方已适配**：只更新依赖/构建/重装，不复制或改写上游代码；
3. **官方未适配**：在官方仓库上建 `adapt/dsh-x.y.z` 分支，做最小修改并跑测试；
4. 不手工编辑 profile 的 `package.json` / `cordis.yml`，统一用 `pnpm dsh plugin`；
5. 每次替换/适配在 [CHANGELOG.md](CHANGELOG.md) 记录，便于回滚。

## 升级步骤

1. **记录当前版本**：在 DSH 源码 checkout 里运行 `pnpm dsh --version`，并备份 profile。
2. **阅读变更**：查看 DSH 的 release notes / plugin 文档，重点看 theme、slots、locale、webServer、client bundle 五项。
3. **更新依赖**：`pnpm install`（DSH 源码 checkout）并重启 Host。
4. **重新装配插件**：
   ```powershell
   pnpm dsh plugin --profile plugins add github:vers123/dsh-skin-vers
   ```
   本地 `link:` 开发安装见 [README.md](README.md#本地开发安装)。
   或在 Plugins 页对 `dsh-skin-vers` 调用一次 `enabled: true` 触发重组。
5. **跑自动检查**：
   ```powershell
   node --test tests
   node --check index.js
   node --check client.js
   ```
6. **浏览器验收**：Ctrl+F5 → Plugins 页 → 设置 → `dsh-skin-vers`，按下面的清单逐项确认。
7. **放宽版本**：全部通过后，把 `engines.dsh` 的上界改到下一个已验证的大版本，并在 [CHANGELOG.md](CHANGELOG.md) 记录。

## 升级后验收清单

- [ ] Plugins 页出现 `dsh-skin-vers`，名称、头像、描述正常
- [ ] 设置导航出现 `dsh-skin-vers`，图标显示正常（当前为项目所有者提供的角色头像）
- [ ] 两套内置皮肤可切换，亮/暗配色正确
- [ ] 背景图、视频、透明度、角色、角色大小、强调色、皮肤 CSS 生效
- [ ] 透明度/角色大小可直接输入数字并保存
- [ ] 用户皮肤目录可发现；同名覆盖内置
- [ ] 导入/导出往返；非法包/路径穿越被拒
- [ ] 重启后设置保留；停用插件后官方主题恢复
- [ ] Host 终端与浏览器 Console 无 error

## 兼容面清单

| 面 | 当前用法 | 变化时的处理 |
|---|---|---|
| Host 注入 | `ctx.inject(['webServer'], …)` | 若服务名/注入方式变化，改 `index.js` 的 `apply` |
| 路由注册 | `webServer.register({ kind: 'exact' \| 'prefix', path, handler })` | 已对 `register` 缺失做降级（只警告、禁用路由） |
| 设置存储 | 自有 `$DSH_HOME/skin-vers/settings.json` | 不受 DSH 设置 schema 影响；路径常量集中在 `index.js` |
| 主题 token | `ctx.theme.overrideTokens(source, { name: { light, dark } })` | 已做 feature detection；API 缺失/抛错时自动退化为 CSS 变量注入 |
| 设置页 slot | `settings.section` + `settings.section.icon` | slot 缺失时警告并跳过页面；theme/background 仍可用 |
| 角色 slot | `shell.overlay` | 同上；slot 变化只影响角色浮层 |
| 本地化 | `ctx.locale.register(ns, { zh, en })` / `bind(ns)` / `subscribe` | 已做 guard；缺失时回退为 key 文本，不阻塞页面 |
| Client 模块 | `window.__ModuleLoader__.load({ id, factory })` + `require('react')` | 变化时更新 `client.js` 顶部包装 |
| 插件元数据 | `package.json` 的 `icon` / `dsh.client` / `engines.dsh`，`locale/*.json` 的 `meta` | 按 DSH 插件清单规范更新；升级后清一次元数据缓存 |
| 皮肤数据 | 14 个 `--dsw-alias-*` token + 自有 `skin.json` | token 改名时在皮肤 `skin.json` 与 `mergedTokens()` 中改映射 |
| 详情页 Markdown | README 原生 Markdown、原生图片、无裸 HTML | 详情页使用 `omitHtml`；不要用 `<img>`/HTML 表格 |

## 内置的适配保护

代码里已经预留了这些降级点：

- `index.js`：`webServer.register` 不存在时警告并禁用 Host 路由；
- `index.js`：`packageVersion` 从 `package.json` 读取，不再写死；
- `client.js`：`ctx.theme.overrideTokens` 缺失或抛错时，用 `:root` + `body[data-ds-dark-theme]` 注入 CSS 变量；
- `client.js`：`ctx.locale` 不可用或 `bind` 不存在时，回退到 key 文本；
- `client.js`：slots 服务不可用时警告并跳过设置页/角色注册，主题与背景仍会应用；
- `engines.dsh` 上界防止未验证的 0.4+ 静默加载。

## 如果升级后坏了

1. 先看 Host 终端与浏览器 Console 的第一条错误，定位是 Host 路由、主题、slots 还是 locale；
2. 在 Plugins 页停用 `dsh-skin-vers`，确认页面恢复到官方主题；
3. 回滚 `package.json` 的 `engines.dsh` 或回退到上一个已验证提交；
4. 按“兼容面清单”只改对应的一层，避免同时重写 Host 与 Client；
5. 修复后补一条测试/验收记录，再放宽 `engines.dsh`。

## 版本策略

- `0.1.0`：验证 `0.2.3-alpha.4`；
- `0.1.1`：适配 `0.3.0-rc.1`，放宽到 `<0.4.0-0`；
- `0.1.2`：适配 `0.3.0-rc.2`；
- `0.1.3`：适配 `0.3.0-rc.4`（复核 `rc.3` 升级指南并在 `plugins` profile 实测）；
- `0.1.4`：公开仓库版本：移除原受限美术素材，换用原创 SVG 背景与图标；安装文档改为 GitHub `github:` 安装；
- `0.1.5`：插件图标换回项目所有者提供的角色头像 `pack.png`（不在 MIT 范围）；其余公开版清理保持不变；
- `0.2.x`：适配下一个 DSH 小版本时才升；
- `engines.dsh` 上界总是**下一个未验证大版本**，通过验收后再放宽；
- 每次适配在 [CHANGELOG.md](CHANGELOG.md) 的 `Compatibility` 下记录 DSH 版本与改动点。
