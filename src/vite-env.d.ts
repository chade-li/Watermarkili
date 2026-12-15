declare module 'virtual:build-info' {
  /** 打包年份，由 vite.config.ts 在开发服务器启动 / 构建时注入 */
  export const BUILD_YEAR: number;

  /** 应用版本号，取自 package.json 的 version 字段 */
  export const APP_VERSION: string;
}
