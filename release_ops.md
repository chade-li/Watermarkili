# 发布运维

本文件是发版的唯一入口：上半部分记录每个版本改了什么，下半部分记录发版要用的配置与操作。

日常开发、环境安装、本机构建（Windows / macOS / Linux 各自怎么打）见 [README.md](./README.md)。

## 一、变更记录

### v0.1.0（2026-12-15）

首个版本，纯客户端（浏览器原生 Canvas 2D）的跨平台图片加水印工具。

#### 功能特性

1. **选择图片**：拖拽或点击选择本地图片，支持 PNG / JPEG / WebP，按 EXIF 方向自动校正。
2. **水印文本**：默认「测试水印文本可修改」，支持多行输入。
3. **水印位置**：平铺模式铺满整图；单图模式支持九宫格定位（左上、上中、右上、左中、居中、右中、左下、下中、右下）。
4. **水印颜色**：16 色快捷色板（悬停显示 `#HEX · RGB(r, g, b)`）+ 原生取色器 + RGB 值直接输入（支持 `255, 255, 255` / `rgb(255, 255, 255)` / `#FFFFFF`，非法输入实时提示）。
5. **字号 / 透明度**：字号按图片短边比例缩放；透明度 0% 完全不透明、100% 完全看不见（数值越大越淡），并始终叠加轻微阴影保证浅色图片上可读。
6. **倾斜度 / 密集度**：倾斜 -90° ~ 90°；密集度 1 ~ 10，仅平铺模式生效。
7. **图片预览与下载**：预览所见即所得，点「下载水印图片」导出原分辨率的 PNG / JPEG / WebP；文件名规则为 `原文件名去除特殊字符-Watermarkili.扩展名`（如 `测试 图(1).jpg` → `测试图1-Watermarkili.jpg`）。
8. **隐私提示**：页面顶部常驻绿色隐私横幅，明确说明「纯客户端方案」，图片不出本机。
9. **开源与版权信息**：顶部栏常驻 GitHub 入口（点击后在系统浏览器中打开仓库），底部展示版权、版本年份与官网链接。

## 二、版本号（单一真源）

版本号只在 `package.json` 的 `version` 字段维护一份，其余位置全部自动派生：

| 位置 | 取值方式 | 影响范围 |
| --- | --- | --- |
| `package.json` → `version` | 手改，**唯一真源** | — |
| `src-tauri/tauri.conf.json` → `version` | 固定写 `"../package.json"`，由 Tauri 读取该文件的 `version` | 安装包文件名、MSI/NSIS 版本信息、macOS `CFBundleShortVersionString`、deb 的 `Version` 字段、CI 里 `tauri-action` 的 `__VERSION__` |
| 界面右上角 `vX.Y.Z` 角标 | `vite.config.ts` 的 `virtual:build-info` 在开发服务器启动 / 构建时读取 `package.json` 注入 | Web 版与桌面端的界面显示 |
| `src-tauri/Cargo.toml` → `version` | 独立维护，**不参与**打包版本（`tauri.conf.json` 有值时优先用后者） | 仅 Rust crate 自身元数据 |

所以发版只改一处：`package.json` 的 `version`，然后重新打包 / 打 tag。

几个容易踩的点：

- **改完版本号要重启 `pnpm dev`**：虚拟模块的结果会被 Vite 的模块图缓存，热更新不会让它失效；正式构建每次都会重新求值，不受影响。
- **底部版权的年份**（`Copyright © 2026`）同样来自 `virtual:build-info`，取 `new Date().getFullYear()`，跨年重新打包自动更新，无需手改。
- **为什么用虚拟模块而不是 Vite 的 `define`**：`define` 在开发模式下对客户端代码不生效（Vite 内部的 `vite:define` 插件遇到 `consumer === 'client' && !isBuild` 会直接 return），只在构建时替换；用 `define` 会导致 `pnpm dev` 里变量未定义而白屏。
- **`Cargo.toml` 的版本不需要和 `package.json` 一致**：它只在 `tauri.conf.json` 没写 `version` 时才兜底；两边不一致不会报错，但建议顺手同步以免误会。

## 三、发版相关配置项

两处配置只在发版产物上生效，改错了本机开发看不出来，所以单独记在这里。

### identifier

`src-tauri/tauri.conf.json` 的 `identifier` 是 `com.chade.watermarkili`。

- **不要写成 `.app` 结尾**：macOS 的 App 包后缀就是 `.app`，`com.watermarkili.app` 会让 `tauri build` 告警，也与系统识别逻辑冲突。
- **发版后不可再改**：这个值绑定 macOS 的签名标识与配置目录。发布之后再改，用户的设置和 WebView 数据看起来「丢了」（实际是换到了新目录），所以必须在第一次发版前定下来。

### 安装器语言

MSI 与 NSIS 是两个不同的字段，**字段名和取值都不一样**，最容易配了却没生效：

| 安装器 | 配置 | 说明 |
| --- | --- | --- |
| MSI | `bundle.windows.wix.language: "zh-CN"` | 单数 `language`，BCP-47 写法，产物文件名因此带 `_zh-CN` 后缀 |
| NSIS | `bundle.windows.nsis.languages: ["SimpChinese"]` | 复数 `languages`，**NSIS 的语言名不是 `zh-CN` 而是 `SimpChinese`**，写错不报错、只会静默回退成英文界面 |

NSIS 的 `languages` 默认值是 `["English"]`，规则是「系统语言不在列表里时用第一项」，所以只填 `SimpChinese` 一项就等于强制中文界面。多语言才需要打开 `displayLanguageSelector`（默认 `false`）。

注意这两个字段都必须放在 `bundle.windows` 下：Tauri 2 的 `bundle` 层没有 `language` 字段（那是 v1 的写法），写到 `bundle` 下会让任何 tauri 命令在解析配置阶段直接报 `Additional properties are not allowed`。

## 四、发版工作流

仓库里是 [.github/workflows/release.yml](./.github/workflows/release.yml)，一个 `build` job 用矩阵铺三个平台：

| job | Runner | 产物 |
| --- | --- | --- |
| `build (macos-universal)` | `macos-latest` | 一份通用 dmg，Intel 与 Apple Silicon 都能装（`--target universal-apple-darwin`） |
| `build (linux-x64)` | `ubuntu-22.04` | deb、rpm、AppImage（用 22.04 而非 latest，是为了 glibc 兼容面更广） |
| `build (windows-x64)` | `windows-latest` | msi、nsis |

两条触发方式：

- **发版**：打 tag 推上去（`on.push.tags: ['v*']`），三个 job 产出安装包并挂到**草稿** Release，确认无误后在 GitHub 上手动点发布。
- **只验证能不能编过**：在 Actions 页面点 `Run workflow`（`workflow_dispatch`）。这条路**不创建 Release**，安装包只作为 Artifact 保留（默认 90 天）。

几个注意点：

- **tag 必须和 `package.json` 的版本号一致**：workflow 用的是 `tagName: v__VERSION__` 占位，`__VERSION__` 由 `package.json` 的 `version` 替换；打 `v0.2.0` 而版本号还停在 `0.1.0` 会直接失败。
- **CI 里显式跑了 `pnpm install --frozen-lockfile`**：`tauri-action` 只负责编译与打包，不会替你装前端依赖；少了这步，`beforeBuildCommand` 里的 `pnpm build` 会因找不到 `node_modules` 而失败。
- **`pnpm/action-setup@v4` 没有写死版本**：它读 `package.json` 的 `packageManager` 字段（当前 `pnpm@12.29.0`），保证本地与 CI 用的是同一个 pnpm，避免锁文件行为差异。
- **Linux 额外装了 `rpm`**：`bundle.targets: "all"` 在 Linux 上包含 rpm，缺 `rpmbuild` 会让打包阶段直接失败。

### 草稿 Release 是哪来的

推送 tag 后出现草稿 Release **不是 GitHub 的默认行为**，是 workflow 里显式配的：

- `on.push.tags` 只决定**什么时候跑**。GitHub 收到 tag 推送只会建一个 git ref，Releases 是独立对象，必须调 API 才会存在。
- `tauri-action` 的 `tagName`（`v__VERSION__`）决定**建不建 Release、挂到哪个 tag**。这个 input 没有默认值，省略它就退化成纯编译——手动触发那条路就是这么做的。
- `releaseDraft: true` 决定是**草稿**还是直接公开。它在 `tauri-action` 里的默认值是 `false`，不写就会立刻公开发布；CI 产物没有代码签名，会被 SmartScreen / Gatekeeper 拦，所以这行必须保留。

反过来说，如果 `tagName` 算出来的 `v0.2.0` 与你推的 tag 不一致，`tauri-action` 会**自己新建一个 `v0.2.0` 的 tag** 再挂 Release，这就是「只推了一个 tag 却多出一个」的根因。

## 五、仓库需要的一次性配置

1. **工作流推到默认分支**：`.github/workflows/*.yml` 必须在默认分支上，Actions 页面左侧才会出现这个 workflow。
2. **启用 Actions**：新仓库默认禁用，第一次进 Actions 页面会有一个确认按钮，点掉即可。
3. **Settings → Actions → General → Workflow permissions → 选 `Read and write permissions` → Save**（必做）。workflow 里的 `permissions: contents: write` 只能在上限内收窄、不能突破仓库设置；仓库是只读时，`tauri-action` 创建 Release 会返回 `403 Resource not accessible by integration`，而且编译全过、只在最后一步失败，看着很像代码问题。
4. **不需要配任何 Secret**：用的是 `${{ secrets.GITHUB_TOKEN }}`，每次运行自动注入。

代价是签出来的安装包**没有代码签名**：Windows 首次运行会弹 SmartScreen「未知发布者」，macOS 会被 Gatekeeper 拦（右键打开可绕过）。要消除需要 Authenticode 证书 + Apple Developer 账号（`APPLE_CERTIFICATE` / `APPLE_ID` 等 secret）。

## 六、发版操作

### 第一次：先手动试跑

Actions → 左侧 `release` → 右上 **Run workflow** → 分支选 `main`。

这条路不产生 Release，用来验证三平台都能编过、NSIS 界面确实是中文。**不要一上来就打 tag**：万一 macOS 编译失败，你会留下一个指向失败构建的 tag，还得删掉重来。

### 正式发版

```bash
# 1. 确认 tag 与 package.json 的版本号一致
git tag v0.1.0

# 2. 单独推 tag —— git push 不会自动带上 tag
git push origin v0.1.0
```

完整顺序：改 `package.json` 的 `version` → 在本文档「一、变更记录」顶部补一节 → 提交 → 打 tag → 推 tag。

### 打错 tag 怎么回滚

```bash
git tag -d v0.1.0                    # 删本地
git push origin :refs/tags/v0.1.0    # 删远端
```

如果已经生成了草稿 Release，去 **Releases** 页面把它也删掉，否则下次跑时 `tauri-action` 会直接复用同名 Release。

### 发布后

草稿 Release 对公众不可见。进去之后：

1. 把本文档对应版本的变更记录粘到描述框（workflow 里只写了一行占位）
2. 确认三个安装包都在
3. 点 **Publish release**

这一步刻意留给人工：CI 产物没签名，自动发布等于把会被拦截的包直接推给用户。

## 七、常见失败

| 现象 | 原因与处理 |
| --- | --- |
| macOS job 跑 20 分钟以上 | 正常。`universal-apple-darwin` 要把两个架构各编一遍再合并，是最慢的一个；第二次跑有 `rust-cache` 会快很多 |
| `403 Resource not accessible by integration` | 「五」里第 3 步的 workflow permissions 没开成 `Read and write` |
| Windows job 卡在 `Downloading WiX/NSIS` | runner 下载打包器超时，`Re-run failed jobs` 重试通常即可 |
| `rpmbuild not found` | apt 那行被删了。`targets: "all"` 在 Linux 上包含 rpm，必须保留 `rpm` 这个包 |
| `pnpm install` 报 lockfile 过期 | 本地改了 `package.json` 却没更新 `pnpm-lock.yaml`，本地跑一次 `pnpm install` 再提交锁文件 |
| 类型检查 / 测试失败 | 这步故意排在打包之前，本地先 `pnpm exec tsc --noEmit && pnpm test` 复现 |
| Actions 页面看不到 `release` | 工作流还没推到默认分支，或者 Actions 被禁用（见「五」） |
| 推了一个 tag 却多出另一个 tag | `tagName: v__VERSION__` 按 `package.json` 的版本命名，与推的 tag 不一致时会自建。见「四 · 草稿 Release 是哪来的」 |
