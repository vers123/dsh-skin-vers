# dsh-skin-vers 设计与实施计划

> **状态** 当前版本 **v0.1.5**：已公开到 GitHub；适配 DSH `0.3.0-rc.4`；内置皮肤使用原创 SVG 背景，插件图标使用项目所有者提供的角色头像（不在 MIT 范围）。

## 1. 目标与成功标准

给 DSH Web 提供一个可公开分发、也可本地自托管的皮肤系统：

- 内置两套皮肤，用户可在 `$DSH_HOME/skin-vers/skins` 添加自己的皮肤；
- 在 **设置 → dsh-skin-vers** 切换皮肤，调整背景图片/视频、角色浮层、透明度、强调色、每皮肤 CSS；
- 以 `.dshskin.json` 导入/导出；
- 不执行皮肤 JS，不改 DSH 官方文件；
- 仅验证 Web profile。

成功标准：

| 编号 | 标准 |
|---|---|
| A1 | 设置页列出内置 + 用户皮肤，切换后无需重启即时生效 |
| A2 | 亮/暗两种模式都协调，14 个 `--dsw-alias-*` 与 `skin.json` 一致 |
| A3 | 背景图片、视频、角色、CSS 可独立开关；视频静音循环并在减少动态/隐藏时暂停 |
| A4 | 用户目录中的皮肤可被发现，同名覆盖内置 |
| A5 | 导入/导出往返；非法包、路径穿越、超大文件被拒绝并给出原因 |
| A6 | 设置持久化到 `$DSH_HOME/skin-vers/settings.json` |
| A7 | 停用插件后 token/CSS/背景/角色全部撤销 |
| A8 | Plugins 页显示 `dsh-skin-vers` 与角色头像；无 Console error |

## 2. 当前状态

| 项 | 状态 |
|---|---|
| 代码 | `index.js`、`client.js`、`lib/*`、`skins/*`、`tests/*` 完成 |
| 测试 | `node --test tests` **15/15 通过**；`npm pack --dry-run` 通过 |
| 安装 | 支持 GitHub `github:` 安装与本地 `link:` 开发安装；已在 `plugins` profile 的 DSH `0.3.0-rc.4` 上实测 |
| Host 路由 | `/dsh-skin-vers/*` 已注册（裸请求 401，未知路径 404） |
| Client | `settings.section: skin-vers`、`shell.overlay: skin-vers-character` 已 active |
| 视觉验收 | 已用无头 Chrome 验证皮肤卡片、原创背景、设置页与上下文面板 |
| GitHub | 公开仓库 `vers123/dsh-skin-vers`，`main` 已推送 |

## 3. 设计决策

| 项 | 决策 | 理由 |
|---|---|---|
| 形态 | 公开 GitHub 仓库 + 本地可自托管，Web profile | 当前使用场景 |
| 包名 / 仓库 | `@vers123/dsh-skin-vers` / 公开 `vers123/dsh-skin-vers` | 公开仓库，暂不发布 npm |
| 技术栈 | 纯 JS，无构建、无运行时依赖 | 单文件 client 足够；后续再迁 TS |
| 皮肤格式 | `skin.json` + 可选 `skin.css` | 数据化、可校验、可导入导出 |
| 皮肤位置 | 内置 `skins/` + 用户 `$DSH_HOME/skin-vers/skins` | 内置开箱即用，用户可扩展 |
| 设置 | 自定义 `settings.json`，不走 Config/configForms | 避免 schemastery/cordis 依赖 |
| 设置页 | `settings.section` 独立页 | 比 General 行更适合列表/预览 |
| 主题应用 | `ctx.theme.overrideTokens()` + 皮肤 CSS | 官方扩展点；核心配色只碰别名 token |
| 背景 | 固定层 + 半透明 `bg-base` token | 不修改组件结构 |
| 角色 | `shell.overlay` 图片 | 框架级浮层，默认 click-through |
| 导入导出 | `.dshskin.json`（base64） | 无 ZIP 依赖；视频大文件走目录 |
| 素材 | 用户提供，仅个人私有使用 | 版权与仓库私有 |

## 4. 目录

```text
dsh-skin-vers/
├─ index.js                 # Host：路由、扫描、设置、导入导出
├─ lib/
│  ├─ skins.mjs             # 扫描 / 校验 / MIME / 路径安全
│  ├─ settings.mjs          # 读取 / 合并 / 原子写入
│  └─ bundle.mjs            # .dshskin.json 打包解包
├─ client.js                # 浏览器模块：主题、背景、角色、设置页
├─ skins/
│  ├─ nightfall/            # 夜岚
│  └─ sakura/               # 纸樱
├─ locale/{en,zh}.json      # 插件显示元数据
├─ icon.png                 # 插件图标（项目所有者提供的角色头像，640×640）
├─ tests/                   # node --test
├─ README.md / README.en.md
├─ PLAN.md / ASSETS.md / LICENSE
└─ cordis.patch.yml
```

## 5. 数据格式

### 5.1 `skin.json`

字段与约束详见 [README.md](README.md#皮肤格式)。要点：

- `id`：`[a-z0-9-]{1,40}`；
- `tokens`：`--dsw-*` → `{ light, dark }`；
- 资产相对路径、禁止 `..`；
- `background` / `character` / `css` 可选；
- 单资产 ≤ 64 MiB，CSS ≤ 512 KiB。

### 5.2 `settings.json`

```json
{
  "version": 1,
  "active": "nightfall",
  "perSkin": {
    "nightfall": {
      "background": true,
      "opacity": 0.35,
      "video": false,
      "character": true,
      "characterSize": 96,
      "accent": "",
      "css": true
    }
  }
}
```

`normalizeSettings()` 会补默认值、限制范围、校验 `#rrggbb`；写入使用临时文件 + rename。

### 5.3 `.dshskin.json`

```json
{
  "format": "dsh-skin-vers",
  "version": 1,
  "skin": { "format": 1, "id": "my-skin" },
  "files": [{ "path": "assets/bg.webp", "base64": "…" }],
  "omitted": []
}
```

整包 ≤ 48 MiB，单文件 ≤ 16 MiB；导入先写临时目录，校验后原子替换。

## 6. Host

### 6.1 路由

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/dsh-skin-vers/catalog.json` | 皮肤列表、active、settings、invalid |
| GET | `/dsh-skin-vers/icon.png` | 插件头像 |
| GET | `/dsh-skin-vers/skin/<id>/<path>` | 资产/CSS/视频（prefix） |
| GET | `/dsh-skin-vers/settings.json` | 当前设置 |
| PUT | `/dsh-skin-vers/settings.json` | 保存设置（仅回环） |
| POST | `/dsh-skin-vers/import` | 导入 bundle（仅回环） |
| GET | `/dsh-skin-vers/export?skin=<id>` | 导出 bundle |

### 6.2 安全

- 写路由：Host 头必须回环，拒绝 `Sec-Fetch-Site: cross-site`，Origin 必须与 Host 同源；body 上限 64–70 MiB。
- 资产：`path.resolve` + `realpath` 边界检查；拒绝 `..`/绝对路径/符号链接逃逸；按文件头判断 MIME；视频支持 Range；`nosniff`。
- 设置：进程内 Promise 队列串行化，临时文件 + rename；错误返回明确状态。
- 不读写 profile 的 `package.json` / `cordis.patch.yml`。

## 7. Client

- 单文件 `client.js`：`window.__ModuleLoader__.load({ id, factory(require) { … } })`，React 来自 `require('react')`。
- `inject: ['theme', 'slots', 'locale']`。
- `load()` 拉取 catalog/settings；`applyAll()` 合并 token，调用 `ctx.theme.overrideTokens(SOURCE, tokens)`，注入皮肤 CSS，创建固定背景层与角色，设置 `body[data-skin-vers]`。
- `settings.section` 注册「dsh-skin-vers」页；`settings.section.icon` 使用项目所有者提供的角色头像 `icon.png`；`shell.overlay` 注册角色，锚定聊天区左下（无聊天容器时回落右下）。
- 修改后 250 ms 防抖 PUT；失败回滚并显示原因。
- 所有 DOM/样式/监听在 `ctx.effect` 中清理；停用后恢复官方背景与主题。

## 8. 内置皮肤

| 皮肤 | 背景 | 角色 | 配色 |
|---|---|---|---|
| `nightfall` 夜岚 | `assets/bg.svg`（原创夜极光渐变） | 无 | 深底、半透明层、teal `#5eead4` |
| `sakura` 纸樱 | `assets/bg.svg`（原创花瓣渐变） | 无 | 米白、暖棕、玫瑰 `#c2627a` |

- 公开版本移除了原内置插画、视频与 `_library/`；内置皮肤改用项目原创 SVG 渐变背景，插件图标使用项目所有者提供的角色头像，角色浮层仍由用户皮肤自定义。
- 代码与原创 SVG 背景按 MIT 发布；`icon.png` 为项目所有者提供的角色素材，不在 MIT 许可范围；说明见 [ASSETS.md](ASSETS.md)。

## 9. 兼容性与升级

| 兼容面 | 当前用法 | 变化时的处理 |
|---|---|---|
| Host 注入 / 路由 | `ctx.inject(['webServer'])`、`register({ kind, path, handler })` | `register` 缺失时警告并禁用路由 |
| 主题 token | `ctx.theme.overrideTokens()` | 缺失或抛错时注入 `:root` + `body[data-ds-dark-theme]` CSS 变量 |
| 设置页 / 角色 slot | `settings.section`、`settings.section.icon`、`shell.overlay` | slots 不可用时警告并跳过注册，主题/背景仍应用 |
| 本地化 | `locale.register` / `bind` / `subscribe` | 缺失时回退为 key 文本 |
| Client 模块 | `__ModuleLoader__.load` + `require('react')` | 变化时更新 `client.js` 顶部包装 |
| 皮肤 token | 14 个 `--dsw-alias-*` | token 改名时在 `skin.json` 与 `mergedTokens()` 中映射 |

版本闸门：`engines.dsh: ">=0.2.3-0 <0.4.0-0"`；已验证 `0.2.3-alpha.4`，并完成 `0.3.0-rc.1`、`0.3.0-rc.2` 与 `0.3.0-rc.4` 接口核对（`plugins` profile 实测）。升级流程、验收清单与回滚步骤见 [UPGRADING.md](UPGRADING.md)，变更记录见 [CHANGELOG.md](CHANGELOG.md)。

## 10. 实施阶段

| 阶段 | 内容 | 状态 |
|---|---|---|
| 0 | 建目录、`git init`、写 PLAN、README 骨架 | ✅ |
| 1 | `lib/*` + tests + `index.js` 路由 | ✅ |
| 2 | 素材、两套皮肤、视频、图标 | ✅（原素材已在公开版本替换） |
| 3 | `client.js` 运行时 + 设置页 | ✅ |
| 4 | 导入导出、locale、README/ASSETS | ✅ |
| 5 | link 安装、Host/Client 加载验证 | ✅ |
| 6 | GitHub 建仓 + push | ✅ 公开仓库 |
| 7 | 后续 DSH 版本升级适配 | ⏳ 按 UPGRADING.md 持续执行 |

后续提交摘要见 [CHANGELOG.md](CHANGELOG.md)。

## 11. 验收

按 [README.md](README.md#安装) 安装后检查：

1. Plugins 页出现 `dsh-skin-vers`，头像为项目所有者提供的角色头像，名称为 `dsh-skin-vers`；
2. Settings 出现「dsh-skin-vers」，两套皮肤可切换；
3. 亮/暗、背景图、视频、角色、透明度、强调色、CSS 开关均生效；
4. 用户目录放一套皮肤后可见；同名覆盖内置；
5. 导入/导出往返；非法包/路径穿越/超大文件被拒；
6. 重启后设置保留；停用插件后恢复官方主题；
7. Host 终端与浏览器 Console 无 error。

## 12. 风险

| 风险 | 缓解 |
|---|---|
| token/选择器随 DSH 升级变化 | 核心只用 14 个别名 token；深度 CSS 限定 `body[data-skin-vers]` |
| 背景被不透明表面遮住 | `bg-base` 使用半透明；先做最小视觉验证 |
| 视频性能/格式 | H.264 yuv420p + faststart、静音、默认关闭、减少动态时暂停 |
| 导入包过大 | 48 MiB/16 MiB 上限，超限提示手动复制 |
| 写接口安全 | 回环 Host + 同源 + body 上限 + 路径校验 |
| 素材版权 | 代码与原创 SVG 背景按 MIT 发布；`icon.png` 为所有者提供的角色素材，不在 MIT 范围；其余私有素材不在公开仓库 |
| 设置写并发 | 串行队列 + 临时文件 rename；失败回滚 |
| 首屏闪烁 | 客户端注入晚于首屏，v1 接受；后续可加 host `index-inject` |

## 13. 不做

- 不实现 ZIP 导入导出；不执行皮肤 JS；不做在线市场。
- 不发布 npm、不保证桌面端。
- 角色不做拖拽/互动/语音。
- 不改 DSH 官方代码或 profile 文件；安装通过 `github:`（本地开发使用 `link:`）。

## 14. 参考

- [DSH 插件开发](https://deepseek-harness.github.io/deepseek-harness/develop/basic/)
- [DSH `ui-theme`](https://github.com/deepseek-ai/deepseek-harness/tree/master/packages/client/ui-theme)
- [Bloom](https://github.com/webkubor/dsh-bloom-theme) / [Pixel UI](https://github.com/zhang66633/dsh-pixel-ui) / [dsh-skins](https://github.com/iasiv5/dsh-skins)
- [UPGRADING.md](UPGRADING.md) / [CHANGELOG.md](CHANGELOG.md)
