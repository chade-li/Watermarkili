# 水印灵 / Watermarkili
- 项目名称·中文：水印灵
- 项目名称·英文：Watermarkili
- 项目描述·中文：轻灵小巧的跨平台图片加水印工具
- 项目描述·英文：A lightweight cross-platform image watermarking tool that runs entirely on your device.

## 功能特性（第一版 MVP）
1. **选择图片**：拖拽或点击选择本地图片，支持 PNG / JPEG / WebP，按 EXIF 方向自动校正。
2. **水印文本**：默认「测试水印文本可修改」，支持多行输入。
3. **水印位置**：平铺模式铺满整图；单图模式支持九宫格定位（左上、上中、右上、左中、居中、右中、左下、下中、右下）。
4. **水印颜色**：16 色快捷色板（悬停显示 `#HEX · RGB(r, g, b)`）+ 原生取色器 + RGB 值直接输入（支持 `255, 255, 255` / `rgb(255, 255, 255)` / `#FFFFFF`，非法输入实时提示）。
5. **字号 / 透明度**：字号按图片短边比例缩放；透明度 0% 完全不透明、100% 完全看不见（数值越大越淡），并始终叠加轻微阴影保证浅色图片上可读。
6. **倾斜度 / 密集度**：倾斜 -90° ~ 90°；密集度 1 ~ 10，仅平铺模式生效。
7. **图片预览与下载**：预览所见即所得，点「下载水印图片」导出原分辨率的 PNG / JPEG / WebP；文件名规则为 `原文件名去除特殊字符-Watermarkili.扩展名`（如 `测试 图(1).jpg` → `测试图1-Watermarkili.jpg`）。
8. **隐私提示**：页面顶部常驻绿色隐私横幅，明确说明「纯客户端方案」，图片不出本机。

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
│   │   ├── AppHeader.tsx         # 顶部标题栏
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
│   │   ├── image_file.ts         # 文件解码、文件体积格式化
│   │   ├── watermark_layout.ts   # 布局与尺寸纯函数（含单元测试）
│   │   ├── watermark_layout.test.ts
│   │   └── watermark_renderer.ts # Canvas 水印绘制
│   ├── styles/index.css          # 全站样式与设计变量
│   └── types/watermark.ts        # 参数、图片、定位等类型定义
├── src-tauri/
│   ├── Cargo.toml
│   ├── build.rs
│   ├── tauri.conf.json           # 窗口、打包、CSP 配置
│   ├── capabilities/default.json # 权限：core:default + dialog:default
│   ├── icons/                    # 由 `tauri icon` 生成的全平台图标
│   └── src/
│       ├── main.rs               # 桌面端入口
│       └── lib.rs                # save_image_file 命令（base64 → 文件）
├── tsconfig.json                 # TypeScript 配置：pnpm build 里 tsc --noEmit 的规则来源（strict / noUnusedLocals / jsx）
└── vite.config.ts                # Vite 与 Vitest 配置：端口 1420、构建目标、测试范围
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

### 打包安装包
```bash
pnpm tauri:build
```
产物位置 `src-tauri/target/release/bundle/`：

| 平台 | 产物 | 额外要求 |
| --- | --- | --- |
| Windows | `msi/*.msi`、`nsis/*-setup.exe` | 需已装 MSVC 生成工具 |
| macOS | `dmg/*.dmg`、`macos/*.app` | 需 Xcode 命令行工具；上架公证还需 Apple 开发者账号 |
| Linux | `deb/*.deb`、`appimage/*.AppImage`、`rpm/*.rpm` | 需第 2 步的系统库；AppImage 依赖 `linuxdeploy`（CLI 会自动下载） |

### 常用命令
| 命令 | 作用 | 什么时候用 |
| --- | --- | --- |
| `pnpm install` | 安装依赖（生成 / 复用 `pnpm-lock.yaml`） | 首次拉代码、切换分支后依赖有变动时 |
| `pnpm dev` | 启动纯 Web 开发服务器（http://localhost:1420） | 调界面、调水印参数，不需要 Rust |
| `pnpm tauri:dev` | 启动桌面端开发模式（自动拉起前端服务） | 验证系统保存对话框、窗口尺寸等桌面端行为 |
| `pnpm test` | 运行单元测试（Vitest，跑一次就退出） | 改完 `watermark_layout.ts` 之类纯函数后 |
| `pnpm test:watch` | 监听模式运行单元测试 | 写算法时边改边看结果 |
| `pnpm build` | 类型检查（`tsc --noEmit`）+ 构建到 `dist/` | 提交代码前必跑，能发现 `pnpm dev` 漏掉的类型错误 |
| `pnpm tauri:build` | 打包桌面端安装包（内部会先执行 `pnpm build`） | 出可分发安装包时 |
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
- 禁止尝试自己进行 git 操作(add/commit/push)，你的产物我会在验收后自行决定是否提交和推送！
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
