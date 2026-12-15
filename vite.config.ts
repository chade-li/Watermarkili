import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

const DEV_SERVER_PORT = 1420;

const BUILD_INFO_MODULE_ID = 'virtual:build-info';
const RESOLVED_BUILD_INFO_MODULE_ID = '\0' + BUILD_INFO_MODULE_ID;

/** 读取 package.json 的版本号，作为打包产物与界面展示的唯一真源 */
function read_app_version(): string {
  const package_json_url = new URL('./package.json', import.meta.url);
  const package_json = JSON.parse(readFileSync(package_json_url, 'utf-8')) as { version: string };
  return package_json.version;
}

/** 把构建年份与版本号以虚拟模块注入前端，开发与构建两种模式都能取到 */
function build_info_plugin(): Plugin {
  return {
    name: 'watermarkili:build-info',
    resolveId: (id) => (id === BUILD_INFO_MODULE_ID ? RESOLVED_BUILD_INFO_MODULE_ID : null),
    load: (id) =>
      id === RESOLVED_BUILD_INFO_MODULE_ID
        ? `export const BUILD_YEAR = ${new Date().getFullYear()};\n` +
          `export const APP_VERSION = ${JSON.stringify(read_app_version())};`
        : null,
  };
}

export default defineConfig({
  // 资源用相对路径，dist 才能直接双击打开或部署到子目录（如 GitHub Pages）
  base: './',
  plugins: [react(), build_info_plugin()],
  clearScreen: false,
  server: {
    port: DEV_SERVER_PORT,
    strictPort: true,
    host: false,
    watch: {
      ignored: ['**/src-tauri/**'],
    },
  },
  envPrefix: ['VITE_', 'TAURI_ENV_*'],
  build: {
    target: process.env.TAURI_ENV_PLATFORM === 'windows' ? 'chrome105' : 'safari13',
    minify: process.env.TAURI_ENV_DEBUG ? false : 'esbuild',
    sourcemap: Boolean(process.env.TAURI_ENV_DEBUG),
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
