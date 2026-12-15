# 项目介绍
- 中文：水印灵，轻灵小巧的跨平台图片加水印工具。
- 英文：Watermarkili, a lightweight cross-platform image watermarking tool that runs entirely on your device.

## 功能特性
当前版本 **v0.1.0**，完整的功能清单与版本变更记录见 [release_note.md](./release_note.md)。

## 技术栈
- Tauri 2.x 
  - WEB 前端技术 + Rust 后端
  - 全平台支持，2.0 开始支持移动端
  - https://v2.tauri.org.cn/start/
  - https://github.com/tauri-apps/tauri/releases
- 前端：React 19 + TypeScript 5.9 + Vite 7
- 渲染：浏览器原生 Canvas 2D（预览与导出复用同一套绘制逻辑）
- 包管理：pnpm 12（`package.json` 的 `packageManager` 字段锁定版本，锁文件为 `pnpm-lock.yaml`）
- 测试：Vitest 3（针对纯函数的布局算法做单元测试）
- 图标：`app-icon.png` 为源图，由 `tauri icon` 生成 `src-tauri/icons/` 下全平台图标

## 目录结构
```
Watermarkili/
├── app-icon.png                  # 应用图标源图（1024x1024），用于重新生成图标
├── package.json                  # 脚本、依赖、packageManager（锁定 pnpm 版本）
├── pnpm-lock.yaml                # pnpm 锁文件（已取代 package-lock.json，请勿混用 npm）
├── pnpm-workspace.yaml           # pnpm 12 配置：allowBuilds 放行 esbuild 的构建脚本
├── index.html                    # 入口 HTML
├── src/
│   ├── App.tsx                   # 根组件：状态编排、拖拽拦截
│   ├── main.tsx                  # 挂载入口
│   ├── components/
│   │   ├── AppFooter.tsx         # 底部版权栏（品牌名链接到官网，年份构建时注入）
│   │   ├── AppHeader.tsx         # 顶部标题栏（版本角标、GitHub 入口）
│   │   ├── ControlPanel.tsx      # 左侧参数面板（选图 / 内容 / 样式 / 布局）
│   │   ├── ImageDropzone.tsx     # 图片选择与拖拽区
│   │   ├── PositionPicker.tsx    # 九宫格位置选择器
│   │   ├── PreviewPanel.tsx      # 预览区、导出按钮、空状态
│   │   ├── PrivacyBanner.tsx     # 页面顶部隐私说明横幅
│   │   └── ui/                   # 基础控件：滑杆、取色器、分段控件、多行输入
│   ├── hooks/
│   │   ├── use_preview_canvas.ts # 预览画布绘制（rAF 合并 + 尺寸监听）
│   │   └── use_watermark_image.ts# 图片解码与生命周期管理
│   ├── lib/
│   │   ├── color.ts              # HEX / RGB 互转与 RGB 值输入解析（含单元测试）
│   │   ├── color.test.ts
│   │   ├── constants.ts          # 默认参数、取值范围、色板、字体栈
│   │   ├── export_image.ts       # 导出流水线（Tauri 保存 / 浏览器下载）
│   │   ├── external_link.ts      # 打开外链：桌面端走 opener 插件，Web 端开新标签页
│   │   ├── image_file.ts         # 文件解码、文件体积格式化
│   │   ├── watermark_layout.ts   # 布局与尺寸纯函数（含单元测试）
│   │   ├── watermark_layout.test.ts
│   │   └── watermark_renderer.ts # Canvas 水印绘制
│   ├── styles/index.css          # 全站样式与设计变量
│   ├── types/watermark.ts        # 参数、图片、定位等类型定义
│   └── vite-env.d.ts             # 环境类型：virtual:build-info 虚拟模块的声明
├── src-tauri/
│   ├── Cargo.toml
│   ├── build.rs
│   ├── tauri.conf.json           # 窗口、打包、CSP 配置（version 引用 ../package.json）
│   ├── capabilities/default.json # 权限：core:default + dialog:default + opener:allow-open-url（仅放行 GitHub 仓库与官网地址）
│   ├── icons/                    # 由 `tauri icon` 生成的全平台图标
│   └── src/
│       ├── main.rs               # 桌面端入口
│       └── lib.rs                # save_image_file 命令（base64 → 文件）
├── tsconfig.json                 # TypeScript 配置：pnpm build 里 tsc --noEmit 的规则来源（strict / noUnusedLocals / jsx）
└── vite.config.ts                # Vite 与 Vitest 配置：端口 1420、构建目标、测试范围、build-info 虚拟模块（年份 / 版本号）
```

## 开发&构建

### 需要装什么
| 工具 | 用途 | 是否必需 |
| --- | --- | --- |
| Node.js + pnpm | 装前端依赖、跑开发服务器、打包 | **必需**（所有平台） |
| Rust（rustup） | 编译 Tauri 桌面端 | 只用浏览器调试时**不需要** |
| C++ 编译工具链 | Rust 链接原生代码 | 跑桌面端时必需，各平台不同（见下） |
| WebView2 运行时 | 桌面端渲染窗口 | 仅 Windows 需要注意 |

本项目的包管理器是 **pnpm**（`package.json` 的 `packageManager` 字段已锁定版本，锁文件为 `pnpm-lock.yaml`）。请勿用 `npm install` 混装，两套 node_modules 结构不同，容易出怪问题。

### 第 1 步：安装 Node.js 与 pnpm（三平台通用）

**Windows**
1. 打开 https://nodejs.org/zh-cn/download ，下载 **LTS** 版本的 `.msi` 安装包，保持默认勾选（含 `Add to PATH`）一路下一步。
2. **关闭并重新打开终端**，执行 `node -v`、`npm -v` 确认能打印版本号。

**macOS**
1. 同样从 https://nodejs.org/zh-cn/download 下载 LTS 的 `.pkg` 安装包（或用 Homebrew：`brew install node`）。
2. 执行 `node -v`、`npm -v` 验证。

**Linux（Ubuntu / Debian 为例）**
```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
node -v && npm -v
```
其他发行版可用发行版仓库或 nvm（https://github.com/nvm-sh/nvm）。

**装 pnpm（三平台都一样，任选其一）**
```bash
# 方式一：用 npm 全局安装（最简单）
npm i -g pnpm

# 方式二：用 Node 自带的 corepack 管理版本（无需全局安装）
corepack enable pnpm

pnpm -v   # 能打印版本号即可，要求 pnpm 10 及以上
```
Node 版本要求：**20.19+ 或 22.12+**（Vite 7 的硬性要求），推荐 Node 22 LTS。

### 第 2 步：安装 Rust 与 C++ 工具链（仅跑桌面端需要）

**Windows**
1. **Microsoft C++ 生成工具**（提供 MSVC 链接器与 Windows SDK）
   - 下载 https://aka.ms/vs/17/release/vs_BuildTools.exe
   - 勾选「**使用 C++ 的桌面开发**」，并在右侧「安装详细信息」确认包含 **MSVC v143 生成工具** + **Windows 10/11 SDK**，再安装（约 2~4 GB，耗时较长）
2. **rustup**（Rust 版本管理器，自动配好 `rustc` 与 `cargo`）
   - 下载 https://rustup.rs/ 的 `rustup-init.exe`，运行后直接回车选择 `1) Proceed with standard installation`（默认 MSVC 工具链）
   - 装完**重开终端**，执行 `rustc -V`、`cargo -V` 验证

**macOS**
```bash
# 1. 安装 Xcode 命令行工具（提供 clang 等编译链）
xcode-select --install

# 2. 安装 rustup（一路回车用默认选项）
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source "$HOME/.cargo/env"

rustc -V && cargo -V
```
macOS 无需 WebView2，窗口由系统 WKWebView 渲染。

**Linux（Ubuntu / Debian 为例）**
```bash
# 1. 安装 Tauri 所需系统库
sudo apt update
sudo apt install -y libwebkit2gtk-4.1-dev build-essential curl wget file \
  libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev

# 2. 安装 rustup
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source "$HOME/.cargo/env"

rustc -V && cargo -V
```
Arch、Fedora、openSUSE 等发行版的包名见官方依赖页 https://v2.tauri.org.cn/start/prerequisites/

> Rust 建议始终用最新 stable；若编译时报 MSRV（最低 Rust 版本）相关错误，执行 `rustup update` 升级即可。

### 第 3 步：确认 WebView2 运行时（仅 Windows）
- Windows 11 与绝大多数 Windows 10 已内置，通常无需操作。
- 若下面自检显示 `WebView2` 为 `✘`，到 https://developer.microsoft.com/microsoft-edge/webview2/ 安装 **Evergreen Runtime**（x64 常青版）。

### 第 4 步：一次性环境自检
```bash
pnpm install
pnpm tauri info
```
在输出的 `Environment` 段落里逐项核对：
- `rustc` / `Cargo` → 第 2 步（三平台都要看）
- `WebView2` → 第 3 步（仅 Windows 有这一项）
- `Visual Studio or VS Build Tools` → 第 2 步「Windows」第 1 小步（仅 Windows 有这一项）

### 第一次把项目跑起来（三平台一致）
```bash
# 1. 安装依赖（首次拉代码或切换分支后执行一次）
pnpm install

# 2. 浏览器里预览界面（不依赖 Rust，最快）
pnpm dev
# 然后打开 http://localhost:1420

# 3. 桌面端开发模式（依赖 Rust，首次会编译大量 crate，等几分钟属正常）
pnpm tauri:dev
```
- 浏览器模式下导出走浏览器「下载」；桌面端导出会弹出系统保存对话框。
- Web 开发端口固定为 `1420`（`strictPort`），被占用时会直接启动失败，见下方常见问题。

### 打包与构建场景

先看总览，按需要往下翻对应小节：

| 场景 | 命令 | 产物 | 需要 Rust |
| --- | --- | --- | --- |
| Web 静态包（浏览器版） | `pnpm build` | `dist/` | 不需要 |
| 本地验收 Web 静态包 | `pnpm preview` | 本地 http://localhost:4173 | 不需要 |
| Windows 桌面端 | `pnpm tauri:build` | `src-tauri/target/release/bundle/{msi,nsis}/` | 需要 |
| macOS 桌面端 | `pnpm tauri:build` | `src-tauri/target/release/bundle/{dmg,macos}/` | 需要，且**必须在 macOS 上执行** |
| Linux 桌面端 | `pnpm tauri:build` | `src-tauri/target/release/bundle/{deb,rpm,appimage}/` | 需要，且**必须在 Linux 上执行** |
| 全平台一次性 | GitHub Actions 矩阵（见场景 5） | 三平台产物统一挂到 Release | 云端提供，本机不用装 |

#### 场景 1：只要 Web 版静态产物

```bash
pnpm build          # tsc --noEmit 类型检查 + vite 打包
pnpm preview        # 起 http://localhost:4173 验收
```

产物就是 `dist/` 一个目录，全部内容如下：

| 文件 | 原始 | gzip |
| --- | --- | --- |
| `dist/index.html` | 约 1 KB | 约 0.6 KB |
| `dist/assets/index-*.js` | 约 242 KB | 约 77 KB |
| `dist/assets/index-*.css` | 约 13 KB | 约 3.3 KB |

- 全链路只要 Node + pnpm，**不需要 Rust / MSVC / WebView2**，干净的 CI 机器也能打。
- 部署方式：把 `dist/` 里的内容原样丢给任意静态托管（Nginx、OSS/COS、Vercel、Netlify、Cloudflare Pages、GitHub Pages）即可。
- 打包分发：`Compress-Archive -Path dist\* -DestinationPath watermarkili-web.zip`（Windows）/ `zip -r watermarkili-web.zip dist`（macOS、Linux）。
- 浏览器版的导出走 `export_image.ts` 里的 `isTauri()` 分支，用 `<a download>` 触发下载，功能完整，只是没有系统保存对话框。
- **不能双击 `dist/index.html` 直接打开**：Vite 输出的是 `<script type="module">`，Chromium 系浏览器对 `file://` 下的 ES module 会按 CORS 直接拦掉（origin 为 `null`），页面会白屏。必须通过 http(s) 服务访问。
- `vite.config.ts` 里设了 `base: './'`，所以部署在子路径（如 `https://<user>.github.io/Watermarkili/`）下也能正常加载资源。

#### 场景 2：Windows 桌面端（exe / msi）

```bash
pnpm tauri:build                      # 默认按 tauri.conf.json 的 targets:"all" 打全部
pnpm tauri:build -- --bundles msi     # 只打 MSI 安装包
pnpm tauri:build -- --bundles nsis    # 只打 NSIS 安装包（*-setup.exe）
pnpm tauri:build -- --no-bundle       # 只出裸可执行文件，跳过打包
pnpm tauri:build -- --debug           # 打 debug 版，编译快、体积大
```

注意 pnpm 需要 `--` 把参数透传给 tauri CLI；另外**不需要先手动跑 `pnpm build`**，`tauri.conf.json` 的 `beforeBuildCommand` 会自动执行。

产物位置：

| 产物 | 路径 | 说明 |
| --- | --- | --- |
| 裸可执行文件 | `src-tauri/target/release/watermarkili.exe` | 约 3.2 MB 绿色版，双击即用，依赖系统 WebView2 |
| MSI 安装包 | `src-tauri/target/release/bundle/msi/Watermarkili_0.1.0_x64_zh-CN.msi` | 企业批量分发首选（语言后缀由 `bundle.windows.wix.language` 决定） |
| NSIS 安装包 | `src-tauri/target/release/bundle/nsis/Watermarkili_0.1.0_x64-setup.exe` | 通用安装程序，支持卸载项 |

#### 场景 3：macOS 桌面端（dmg / app）

必须在 macOS 机器上执行（Rust + 原生打包器无法可靠跨平台交叉编译）：

```bash
pnpm tauri:build                                        # 当前机器架构
pnpm tauri:build -- --target aarch64-apple-darwin       # 指定 Apple Silicon
pnpm tauri:build -- --target x86_64-apple-darwin        # 指定 Intel
```

产物：`src-tauri/target/release/bundle/macos/Watermarkili.app`、`bundle/dmg/Watermarkili_0.1.0_<arch>.dmg`。

- 需要 Xcode 命令行工具（`xcode-select --install`）。
- 直接分发 `.dmg` 会触发 Gatekeeper 提示「无法验证开发者」；要消掉提示需 Apple 开发者账号做 codesign + notarize（在 `tauri.conf.json` 的 `bundle.macOS` 里配签名身份）。
- 想出一个 dmg 同时兼容 Intel 与 Apple Silicon，需先 `rustup target add x86_64-apple-darwin aarch64-apple-darwin`，再用 `--target universal-apple-darwin`。

#### 场景 4：Linux 桌面端（deb / rpm / AppImage）

必须在 Linux 上执行，且系统库要装齐（见「第 2 步 · Linux」）：

```bash
pnpm tauri:build                      # 按 targets:"all" 打 deb + rpm + AppImage
pnpm tauri:build -- --bundles deb     # 只打 deb
pnpm tauri:build -- --bundles appimage
```

产物：`src-tauri/target/release/bundle/deb/*.deb`、`bundle/rpm/*.rpm`、`bundle/appimage/*.AppImage`。

- AppImage 依赖 `linuxdeploy`，CLI 首次打包会自动下载。
- AppImage 需要目标机器有 FUSE，否则要以 `./xxx.AppImage --appimage-extract-and-run` 方式运行。
- 通用兼容性最好的是 deb（Debian / Ubuntu 系）与 AppImage（免安装）。

#### 场景 5：全平台一次性（推荐用 CI）

本机只能打当前系统的产物，要一次性出齐三平台，用 GitHub Actions 的矩阵构建。仓库里放 `.github/workflows/release.yml`：

```yaml
name: release
on:
  push:
    tags: ['v*']
  workflow_dispatch:

jobs:
  build:
    strategy:
      fail-fast: false
      matrix:
        include:
          - platform: macos-latest
            args: --target aarch64-apple-darwin
          - platform: macos-latest
            args: --target x86_64-apple-darwin
          - platform: ubuntu-22.04
            args: ''
          - platform: windows-latest
            args: ''
    runs-on: ${{ matrix.platform }}
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - uses: dtolnay/rust-toolchain@stable
        with:
          targets: ${{ matrix.platform == 'macos-latest' && 'aarch64-apple-darwin,x86_64-apple-darwin' || '' }}
      - uses: swatinem/rust-cache@v2
        with:
          workspaces: './src-tauri -> target'
      - name: 安装 Linux 系统依赖
        if: matrix.platform == 'ubuntu-22.04'
        run: |
          sudo apt-get update
          sudo apt-get install -y libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf
      - uses: tauri-apps/tauri-action@v0
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
        with:
          tagName: v__VERSION__
          releaseName: 'Watermarkili v__VERSION__'
          releaseDraft: true
          args: ${{ matrix.args }}
```

发布流程：改 `package.json` 的版本号 → `git tag v0.1.0` → `git push origin v0.1.0`，四个 job 会分别产出 msi/nsis、dmg、deb/AppImage 并挂到草稿 Release 上，本机一个 Rust 都不用装。

#### 版本号怎么改（单一真源）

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

#### 打包注意事项

- **首次打包会联网下载打包器**：Windows 的 WiX（MSI）与 NSIS 各约 2 MB 级。若卡在 `Downloading ...` 后报 `failed to bundle project: timeout: global`，是本机下载超时，不是代码问题。三种处理方式：①先只打 `--bundles msi`；②挂代理（`$env:HTTPS_PROXY="http://127.0.0.1:7890"`）后重试；③改用 CI 打包。
- **`tauri build` 会告警 identifier 以 `.app` 结尾**：`com.watermarkili.app` 与 macOS 的 `.app` 包后缀冲突，正式发版前建议改成 `com.chade.watermarkili`（`tauri.conf.json` 的 `identifier`）。
- **产物不入库**：`dist/`、`src-tauri/target/` 都已在 `.gitignore` 中，几百 MB 的中间产物不会被误提交。
- **中文安装界面已开启**：`tauri.conf.json` 里已配置 `bundle.windows.wix.language: "zh-CN"`，MSI 产物文件名因此带 `_zh-CN` 后缀。该字段必须放在 `bundle.windows.wix` 下——Tauri 2 的 `bundle` 层没有 `language` 字段（那是 v1 的写法），写到 `bundle` 下会让任何 tauri 命令在解析配置阶段直接报 `Additional properties are not allowed`。

### 常用命令
| 命令 | 作用 | 什么时候用 |
| --- | --- | --- |
| `pnpm install` | 安装依赖（生成 / 复用 `pnpm-lock.yaml`） | 首次拉代码、切换分支后依赖有变动时 |
| `pnpm dev` | 启动纯 Web 开发服务器（http://localhost:1420） | 调界面、调水印参数，不需要 Rust |
| `pnpm tauri:dev` | 启动桌面端开发模式（自动拉起前端服务） | 验证系统保存对话框、窗口尺寸等桌面端行为 |
| `pnpm test` | 运行单元测试（Vitest，跑一次就退出） | 改完 `watermark_layout.ts` 之类纯函数后 |
| `pnpm test:watch` | 监听模式运行单元测试 | 写算法时边改边看结果 |
| `pnpm build` | 类型检查（`tsc --noEmit`）+ 构建 Web 静态包到 `dist/` | 提交代码前必跑，能发现 `pnpm dev` 漏掉的类型错误；也是出 Web 版产物的唯一命令 |
| `pnpm preview` | 用本地静态服务器预览 `dist/`（http://localhost:4173） | 验收正式构建出来的 Web 包，不要直接双击 `index.html` |
| `pnpm tauri:build` | 打包桌面端产物（内部会先执行 `pnpm build`） | 出可分发安装包时，各平台差异见「打包与构建场景」 |
| `pnpm tauri <子命令>` | Tauri CLI 原始入口 | 例如 `pnpm tauri info`、`pnpm tauri icon app-icon.png` |
| `pnpm approve-builds` | 重新审批依赖的构建脚本 | 新装依赖提示 `Ignored build scripts` 时 |

### 常见问题
| 现象 | 原因与解决办法 |
| --- | --- |
| `pnpm : 无法将“pnpm”项识别为...` / `pnpm: command not found` | pnpm 没装或没重开终端。执行 `npm i -g pnpm`，或 `corepack enable pnpm` 后重开终端 |
| PowerShell 报「禁止运行脚本 ... pnpm.ps1」 | 执行策略限制。执行 `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` 后重开终端 |
| `ERR_PNPM_IGNORED_BUILDS: Ignored build scripts: xxx` | pnpm 12 默认不执行依赖构建脚本。`esbuild` 已在 `pnpm-workspace.yaml` 的 `allowBuilds` 放行；新增依赖若提示，执行 `pnpm approve-builds` 或手动加一行 `包名: true` |
| `cargo : 无法将“cargo”项识别为...` | Rust 没装，或装完没重开终端。见「第 2 步」 |
| 编译报 `link.exe not found` / `LINK : fatal error LNK1181` | Windows 缺 MSVC 生成工具。重跑 VS Build Tools 安装程序，勾选「使用 C++ 的桌面开发」 |
| macOS 报 `xcrun: error: invalid active developer path` | Xcode 命令行工具缺失或损坏。执行 `xcode-select --install`，必要时 `sudo xcode-select --reset` |
| Linux 报 `The system library glib-2.0 was not found` / `webkit2gtk` 相关错误 | 缺系统库。按「第 2 步 · Linux」把 `apt install` 那一行装齐 |
| 编译报 `package requires rustc x.y or newer` | Rust 版本太旧，执行 `rustup update` |
| 窗口白屏 / 报 WebView2 相关错误（Windows） | 缺 WebView2 运行时，见「第 3 步」 |
| 启动失败提示端口被占用 | 1420 端口被占（通常是上次没退干净的 `pnpm dev`）。Windows 用 `netstat -ano \| findstr :1420` 查 PID；macOS / Linux 用 `lsof -i:1420` |
| 首次 `pnpm tauri:dev` 停在 `Compiling ...` 很久 | 正常现象：Rust 依赖首次需要完整编译，之后走增量缓存会快很多 |
| `pnpm dev` 能跑但 `pnpm build` 报类型错误 | 开发服务器不做类型检查，以 `pnpm build` 的结果为准 |
| `pnpm tauri:build` 报 `failed to bundle project: timeout: global` | 首次打包需联网下载 WiX / NSIS 打包器，本机下载超时（不是代码问题）。处理方式见「打包与构建场景 · 打包注意事项」 |
| 双击 `dist/index.html` 打开是白屏 | Vite 产物是 ES module，`file://` 下会被 CORS 拦掉。用 `pnpm preview` 或任意静态服务器访问 |
| `bundle/macos`、`bundle/deb` 目录不存在 | 桌面端产物只能打当前系统的，Windows 上出不了 dmg / deb。见「打包与构建场景 · 场景 5」用 CI 出全平台 |
| 依赖下载慢 | 前端：`pnpm config set registry https://registry.npmmirror.com`（无需改用 cnpm，换源即可）；Rust：配 crates 镜像 https://rsproxy.cn/ |
| 想换应用图标 | 替换根目录 `app-icon.png`（1024×1024，带透明通道）后执行 `pnpm tauri icon app-icon.png` |

## 设计说明
- **纯本地处理**：图片通过 `createImageBitmap` 解码进内存，仅用 Canvas 绘制，全程不发起任何网络请求，也没有任何统计埋点。
- **参数全部相对化**：字号 = 图片短边 × 字号比例，定位边距 = 短边 × 固定比例。因此预览（缩放后的画布）与原图导出（全分辨率画布）使用同一套绘制函数，观感完全一致。
- **平铺算法**：先把坐标系旋转到水印文字的书写方向，再根据图片四角在旋转坐标系里的投影范围铺网格，保证任意倾斜角度下水印都能盖满四角；密集度只影响网格间距。
- **预览性能**：画布像素比最高取 2，且用 `requestAnimationFrame` 合并连续重绘，滑动参数时不会因反复重绘卡顿。
- **导出流水线**：新建与原图等大的离屏画布 → 绘制水印 → `canvas.toBlob` → 分块转 base64 → Tauri 端 `save_image_file` 落盘；浏览器模式下用对象 URL 触发下载。
- **图片内存释放**：换图时关闭上一张 `ImageBitmap`；React StrictMode 下刻意不在 effect 清理阶段关闭，避免开发环境图片被提前释放。

## 隐私说明
本工具是纯客户端方案：图片只在你本机浏览器内用 Canvas 处理，不会上传到任何服务器，也不经过网络传输，完全不用担心隐私泄露。

## 开发规范
- 最大的宗旨：可读性 + 可维护性 + 可持续性
- 不要写太花哨的代码，改抽取变量就抽取变量，该抽取方法就抽取方法
- 如果是较新的特性，注释写名版本和注意事项
- 逻辑较复杂的地方，也要把注释写明白
- 不要在代码里写入隐私信息，例如 apiKey 之类的
- 方法名命名使用蛇形命名法（Snake Case），即下划线命名法
- 类名 / 组件名 / 结构体 等命名使用驼峰式 (Camel Case)

## To AI Agents
- 需要用到 npm 时，尽量使用 pnpm 代替！
- 需要使用额外工具软件时，尽量使用本地已有安装软件。如果本地安装的不满足需要，或者本地没有安装而需要额外安装时，请跟我确认！
- 改动页面时，要考虑页面在各种设备上的浏览效果适配性，并保证语法在主流浏览器上的兼容性！
- 不要自行发起 git 操作(add/commit/push)；只有我明确要求「提交」「推送」时才执行，其余情况由我验收后自行提交和推送！
- 添加新功能或者修改老功能时，要注意不要影响已有功能，如果避免不了要一起重构，请跟我确认！
- 修改代码时，请优先选择 更解耦、更可读、更好维护、逻辑更好理解的方案，步骤更多不代表更复杂，表更多也不代表更复杂！
- 碰到较大的修改，请自行决定或跟我确认是否使用新的 Worktree 进行隔离，待你验证完毕和我验收OK 再移除它！
- 临时产物注意在验证完成后及时清理，避免造成资源浪费和错误引导！
- `README.md` 和 `.gitignore` 文件内容不要轻易改动，如果需要优化调整，请跟我确认！

## 其他补充
- 科普：Markdown 文件的 Meta 元信息块
  - 位于文件的最顶部
  - 由开始和结束的两行`---`组成，中间包裹着 YAML 或 TOML 格式的数据
  - YAML 节点即为 Meta 元信息属性
  - Skill.md 经常会使用到这个信息
