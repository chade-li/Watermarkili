import { isTauri } from '@tauri-apps/api/core';
import { openUrl } from '@tauri-apps/plugin-opener';

/** 在系统浏览器中打开外部链接：桌面端交给 opener 插件，Web 版打开新标签页 */
export async function open_external_link(url: string) {
  if (isTauri()) {
    try {
      await openUrl(url);
      return;
    } catch {
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
  }

  window.open(url, '_blank', 'noopener,noreferrer');
}
