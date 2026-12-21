# dsh-skin-vers

[English](README.en.md) | 中文

给 DeepSeek Harness（DSH）Web 界面用的**皮肤工作室**：内置两套带原创渐变背景的皮肤，也支持把自定义皮肤放进 `$DSH_HOME/skin-vers/skins`；在设置里切换皮肤、调整背景图片/视频、角色浮层、透明度与强调色，并导入/导出 `.dshskin.json`。

> **项目状态** 本项目已在 [GitHub](https://github.com/vers123/dsh-skin-vers) 公开，暂未发布 npm，不保证桌面端适配。内置皮肤使用项目原创的 SVG 渐变背景；插件图标使用项目所有者提供的角色头像（不纳入 MIT）；除该图标外，原受限插画、角色与视频素材未包含在仓库中。安装前请阅读 [ASSETS.md](ASSETS.md)。

## 特性

| 能力 | 说明 |
|---|---|
| 两套内置皮肤 | **夜岚 Nightfall**：深色玻璃 + 青绿强调；**纸樱 Paper Sakura**：暖纸质感 + 玫瑰强调；均使用原创渐变背景 |
| 用户皮肤 | `$DSH_HOME/skin-vers/skins/<id>/` 即插即用；同 id 覆盖内置皮肤 |
| 背景 | 图片或视频；透明度可调；视频静音循环，`prefers-reduced-motion` 或页面隐藏时暂停 |
| 角色浮层 | 用户皮肤可提供图片角色，位于聊天区左下；可开关、调大小；不拦截点击 |
| 每皮肤 CSS | 可开关的 `skin.css`，用 `body[data-skin-vers="<id>"]` 限定作用域 |
| 导入 / 导出 | 单文件 `.dshskin.json`（JSON + base64 资产），支持覆盖确认与错误提示 |
| 持久化 | 设置保存在 `$DSH_HOME/skin-vers/settings.json`，重启后保留 |
| 安全 | 皮肤是数据（JSON + CSS），不执行 JS；写设置/导入仅接受本机回环请求；资产路径拒绝穿越 |

## 预览

内置皮肤使用的原创 SVG 渐变背景（不是 UI 截图）：

| 夜岚 Nightfall | 纸樱 Paper Sakura |
|---|---|
| ![夜岚渐变背景](skins/nightfall/assets/bg.svg) | ![纸樱渐变背景](skins/sakura/assets/bg.svg) |

## 要求

- DSH **Web** profile（下文示例使用 `plugins`，可换成 `web` 等实际 profile）
- DSH 版本需满足 `engines.dsh`（当前为 `>=0.2.3-0 <0.4.0-0`）
- 使用与 DSH 版本匹配的 `pnpm dsh` 或 `dsh`；不要混用不同版本（兼容性检查会误判）
- 仅验证 Web；桌面端 `desktop` profile 未验证

## 兼容性与升级

| DSH 版本 | 状态 |
|---|---|
| `0.2.3-alpha.4` | ✅ 已验证 |
| `0.3.0-rc.4` | ✅ 已适配并实测（theme / slots / locale / webServer 接口已核对） |
| `0.3.0-rc.2` | ✅ 已适配（theme / slots / locale / webServer 接口已核对） |
| `0.3.0-rc.1` | ✅ 已适配（theme / slots / locale / webServer 接口已核对） |
| `>=0.2.3-0 <0.4.0-0` | ✅ 当前允许范围 |
| `>=0.4.0-0` | ⛔ 默认拦截，完成适配后再放宽 `engines.dsh` |

Host 路由、theme token、slots、locale 都做了 feature detection 与降级；升级 DSH 后按 [UPGRADING.md](UPGRADING.md) 的清单逐项验收，变更记录见 [CHANGELOG.md](CHANGELOG.md)。

## 安装

从 GitHub 安装到指定 profile：

```powershell
pnpm dsh plugin --profile plugins add github:vers123/dsh-skin-vers
```

把 `plugins` 换成你的 profile 名（例如 `web`）。然后启动该 profile 并刷新浏览器（Ctrl+F5）：

```powershell
pnpm dsh --profile plugins --no-open
```

安装后打开 **设置 → dsh-skin-vers**。需要固定版本时可加提交号：

```powershell
pnpm dsh plugin --profile plugins add github:vers123/dsh-skin-vers#<commit>
```

> 暂未发布 npm。GitHub 安装直接使用仓库内已提供的 JS 入口，不需要构建步骤。

### 本地开发安装

需要修改源码并热更新时，先克隆仓库，再用 `link:` 安装：

```powershell
git clone https://github.com/vers123/dsh-skin-vers.git
pnpm dsh plugin --profile plugins add link:<克隆目录的绝对路径>
```

`link:` 安装下修改仓库文件后，Host 插件走重组/热更新，Client 代码刷新页面即可。若同一 profile 已安装 `link:` 版本，先移除再安装 GitHub 版本。

## 使用

- **切换皮肤**：设置 → dsh-skin-vers → 点皮肤卡片。
- **调整当前皮肤**：背景开关、透明度、视频开关、角色开关/大小、强调色、皮肤 CSS 开关。
- **保存**：修改后自动保存（250 ms 防抖），失败会回滚并显示原因。
- **导入**：选择 `.dshskin.json`；同 id 已存在时二次确认覆盖。
- **导出**：导出当前皮肤；超过 16 MiB 的单文件不会进入包，页面提示手动复制。
- **用户目录**：设置页显示 `$DSH_HOME/skin-vers/skins`，可复制路径；把皮肤文件夹放进去后刷新页面。

## 皮肤目录

```text
$DSH_HOME\skin-vers\skins\<id>\
├─ skin.json
├─ skin.css            # 可选
└─ assets/...          # 背景、角色等
```

内置皮肤在插件的 `skins/` 下；同 id 的用户皮肤覆盖内置。

## 皮肤格式

```json
{
  "format": 1,
  "id": "my-skin",
  "name": { "en": "My skin", "zh": "我的皮肤" },
  "description": { "en": "…", "zh": "…" },
  "colorScheme": "both",
  "tokens": {
    "--dsw-alias-bg-base": { "light": "rgba(247,241,232,.55)", "dark": "rgba(27,21,20,.55)" },
    "--dsw-alias-brand-primary": { "light": "#c2627a", "dark": "#e8a0b4" }
  },
  "css": "skin.css",
  "background": {
    "imageLight": "assets/bg.webp",
    "imageDark": "assets/bg-dark.webp",
    "video": "assets/loop.mp4",
    "opacity": 0.3,
    "blur": 0
  },
  "character": { "image": "assets/character.png", "shape": "circle", "size": 96 },
  "options": { "accent": true, "background": true, "character": true, "css": true }
}
```

| 字段 | 必填 | 说明 |
|---|---|---|
| `format` | 是 | 固定为 `1` |
| `id` | 是 | `[a-z0-9-]{1,40}`，在皮肤列表中唯一 |
| `name` / `description` | `name` | 字符串，或 `{ "en": "…", "zh": "…" }`；`name.en` 必须有 |
| `tokens` | 是 | `--dsw-*` → `{ light, dark }` 字符串对；建议只覆盖 `--dsw-alias-*` |
| `css` | 否 | 相对路径，≤ 512 KiB |
| `background` | 否 | `imageLight` / `imageDark` / `video`，透明度 0–1，模糊 0–40 px |
| `character` | 否 | `image`、`shape`（`circle` / `rect`）、`size`（32–256） |
| `options` | 否 | 控制设置页显示哪些开关；默认全开 |

约束：资产路径必须相对皮肤目录且不含 `..`；单资产 ≤ 64 MiB。`skin.css` 示例：

```css
body[data-skin-vers="my-skin"] ::selection {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 30%, transparent);
}
```

## 导入 / 导出

`.dshskin.json` 结构：

```json
{
  "format": "dsh-skin-vers",
  "version": 1,
  "skin": { "format": 1, "id": "my-skin", "name": { "en": "My skin" } },
  "files": [{ "path": "assets/bg.webp", "base64": "…" }],
  "omitted": []
}
```

- 整包 ≤ 48 MiB，单文件 ≤ 16 MiB；视频较大时建议直接放用户皮肤目录。
- 导入先写入临时目录、校验通过后原子替换；覆盖前需要确认。

## 架构

| 部分 | 职责 |
|---|---|
| `index.js` + `lib/*` | 扫描内置与用户皮肤、校验 `skin.json`、设置读写、资产路由、导入导出 |
| `client.js` | 拉取 catalog/settings，调用 `ctx.theme.overrideTokens()` 应用配色，注入皮肤 CSS、背景层与 `shell.overlay` 角色，注册 `settings.section` 页面 |
| `skins/` | 内置皮肤与素材 |
| `$DSH_HOME/skin-vers/` | 用户皮肤与 `settings.json` |

Host 路由（默认 DSH 会话鉴权）：

```text
GET  /dsh-skin-vers/catalog.json
GET  /dsh-skin-vers/icon.png
GET  /dsh-skin-vers/skin/<id>/<path>
GET  /dsh-skin-vers/settings.json
PUT  /dsh-skin-vers/settings.json      # 仅回环
POST /dsh-skin-vers/import             # 仅回环
GET  /dsh-skin-vers/export?skin=<id>
```

## 开发

```powershell
node --test tests
node --check index.js
node --check client.js
npm pack --dry-run
```

设计、阶段与验收标准见 [PLAN.md](PLAN.md)。实现参考：

- [DSH 主题包](https://github.com/deepseek-ai/deepseek-harness/tree/master/packages/client/ui-theme)
- [DSH 插件开发文档](https://deepseek-harness.github.io/deepseek-harness/develop/basic/)
- [Bloom](https://github.com/webkubor/dsh-bloom-theme) / [Pixel UI](https://github.com/zhang66633/dsh-pixel-ui) / [dsh-skins](https://github.com/iasiv5/dsh-skins) 的主题实现

## 安全与限制

- 皮肤代码只执行本插件的 JS；皮肤文件本身是 JSON/CSS 数据。
- 写设置、导入只接受 `127.0.0.1` / `localhost` / `[::1]`；拒绝跨站标记。
- 资产路由做目录边界与符号链接检查，按文件头判断 MIME。
- 深度 CSS 依赖 DSH 组件/选择器，升级后可能失效；核心配色只依赖 14 个 `--dsw-alias-*`。
- 背景视频/大图会占用显存与带宽；默认关闭视频。
- 仅验证 Web profile；桌面端未验证。

## 致谢

- [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 与 [Cordis](https://github.com/cordiverse/cordis)
- 内置背景为本项目原创素材；插件图标为项目所有者提供的角色头像，详见 [ASSETS.md](ASSETS.md)
- 内置皮肤的 token 设计参考了 DSH `ui-theme` 的语义 token 与现有社区主题

## 许可证

代码、内置 SVG 背景与文档均以 [MIT](LICENSE) 许可发布；插件图标 `icon.png` 不在 MIT 范围内，详见 [LICENSE](LICENSE) 与 [ASSETS.md](ASSETS.md)。
