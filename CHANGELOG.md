# Changelog

本项目遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/) 的结构，版本号使用 SemVer。

## [Unreleased]

### Compatibility

- 升级 DSH 后按 [UPGRADING.md](UPGRADING.md) 验收；通过后再放宽 `engines.dsh`。

## [0.1.5] - 2026-12-21

### Changed

- 插件图标换回项目所有者提供的原始角色头像：将 `pack.png`（640×640 PNG）直接作为 `icon.png`，未经缩放或修改。
- 插件图标不纳入 MIT 范围；已在 [LICENSE](LICENSE)、[ASSETS.md](ASSETS.md)、README 与升级说明中标注。公开版内置皮肤的背景仍为项目原创 SVG，原内置角色/视频素材仍不包含在仓库中。

## [0.1.4] - 2026-12-21

### Changed

- 仓库转为公开：主安装方式改为 `pnpm dsh plugin --profile plugins add github:vers123/dsh-skin-vers`，本地 `link:` 安装移至“本地开发安装”说明。
- `package.json` 补充 `author`、`repository`、`homepage`、`bugs` 并更新描述；保留 `private: true`，暂不发布 npm。
- 中英文 README、插件元数据、安装与升级文档同步公开仓库说明；重启 profile 示例统一为 `pnpm dsh --profile plugins --no-open`。

### Removed / Licensing

- 从公开仓库及 Git 历史中移除原受限个人美术素材：内置插画与视频、`skins/_library/`、`docs/` 预览图和旧 `icon.png`。
- 内置皮肤改用项目原创的 SVG 渐变背景（夜岚：夜极光；纸樱：花瓣），插件图标换为全新原创图标；内置皮肤不再附带角色插画。
- 当前仓库中的代码、原创背景、插件图标与文档统一按 [MIT](LICENSE) 发布；素材说明见 [ASSETS.md](ASSETS.md)。

## [0.1.3] - 2026-12-21

### Compatibility

- 适配 DSH `0.3.0-rc.4`（当前使用 `plugins` profile）：`engines.dsh` 保持 `>=0.2.3-0 <0.4.0-0`（已验证范围内）。
- 按 `0.3.0-rc.2 → 0.3.0-rc.3 → 0.3.0-rc.4` 升级指南与代码差异复核：`theme.overrideTokens`、`settings.section` / `settings.section.icon`、`shell.overlay`、`locale.register/bind`、`webServer.register` 与 `__ModuleLoader__` 客户端入口均未变化，无运行时代码改动。
- 在 DSH `0.3.0-rc.4` 的 `plugins` profile 用无头 Chrome 实测：纸樱背景与角色加载、设置入口可见、Host 路由正常。
- 关联 `dsh-context` 更新至上游 `0.98.0`；`dsh-whale-widget` 更新至上游 `0.4.3` 并保留本地 `adapt/dsh-0.2.3` 的 DSH 适配。

### Changed

- 安装与升级文档中的 profile 示例改为当前 `plugins` profile，并同步关联插件版本。

## [0.1.2] - 2026-12-14

### Compatibility

- 适配 DSH `0.3.0-rc.2`：`engines.dsh` 保持 `>=0.2.3-0 <0.4.0-0`（已验证范围内）。
- 按 `0.3.0-rc.1` → `0.3.0-rc.2` 升级指南与代码差异复核：`theme.overrideTokens`、`settings.section` / `settings.section.icon`、`shell.overlay`、`locale.register/bind`、`webServer.register` 与 `__ModuleLoader__` 客户端入口均未变化。
- 关联 `dsh-context` 升级至官方 `0.95.1`（上游已适配 `0.3.0-rc.2`）；`dsh-whale-widget` 仍使用本地 `adapt/dsh-0.2.3` 分支（上游无 0.3 适配）。

### Changed

- 测试使用的 `dsh-skin-*` 临时目录改为在每个测试结束后清理，避免在系统临时目录留下残余。

## [0.1.1] - 2026-12-13

### Compatibility

- 适配 DSH `0.3.0-rc.1`：`engines.dsh` 放宽为 `>=0.2.3-0 <0.4.0-0`。
- 核对 `theme.overrideTokens`、`settings.section` / `settings.section.icon`、`shell.overlay`、`locale.register/bind`、`webServer.register` 与 `__ModuleLoader__` 客户端入口仍可用。
- 关联 `dsh-context` 升级至官方 `0.94.1`。

## [0.1.0] - 2026-12-10

### Added

- 两套内置皮肤：`nightfall`（夜岚）与 `sakura`（纸樱）。
- 用户皮肤目录 `$DSH_HOME/skin-vers/skins`，同 id 覆盖内置。
- 设置页：皮肤卡片、背景图片/视频、透明度、角色浮层/大小、强调色、每皮肤 CSS。
- 透明度与角色大小支持滑块 + 数字输入。
- 角色浮层定位到聊天区左下角，并避开 DSH 左侧宽度调整手柄（无聊天容器时回落到右下角）。
- `.dshskin.json` 导入/导出，含覆盖确认、大小上限与路径安全校验。
- 设置持久化到 `$DSH_HOME/skin-vers/settings.json`。
- Host 路由：catalog、资产、settings、import、export、icon；默认 DSH 会话鉴权。
- 插件头像（`icon.png`）与设置导航角色图标。
- 中文/英文 README，设计文档、素材来源、升级指南。

### Changed

- 设置页改为紧凑面板风格，参考小鲸鱼挂件设置菜单：10px 圆角、12px 字号、行内数值框、分组与细分割线、实底背景。
- README 使用原生 Markdown 图片与普通引用块，兼容 DSH 插件详情页的 `omitHtml` 渲染。
- 同一 profile 的 `dsh-context` 从 npm 0.91.0 替换为官方仓库 `bowenliang123/dsh-context` 0.92.0 的 `link:` 装配；`dsh-whale-widget` 保持在官方 `adapt/dsh-0.2.3` 分支。
- 两个关联插件的升级策略写入 [UPGRADING.md](UPGRADING.md#同一-profile-的其它插件)。

### Compatibility

- 验证 DSH `0.2.3-alpha.4`（Web profile）。
- `engines.dsh`: `>=0.2.3-0 <0.3.0-0`。
- `theme.overrideTokens`、`locale.bind`、slots、`webServer.register` 均有降级保护。
- 详情页图片走 `docs/`，原生 Markdown；不使用裸 HTML。
