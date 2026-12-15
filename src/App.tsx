import { useCallback, useEffect, useState } from 'react';
import { AppFooter } from './components/AppFooter';
import { AppHeader } from './components/AppHeader';
import { ControlPanel } from './components/ControlPanel';
import { PreviewPanel } from './components/PreviewPanel';
import { PrivacyBanner } from './components/PrivacyBanner';
import { use_watermark_image } from './hooks/use_watermark_image';
import { DEFAULT_SETTINGS } from './lib/constants';
import type { WatermarkSettings } from './types/watermark';

interface Notice {
  id: number;
  message: string;
  tone: 'success' | 'error';
}

const NOTICE_DURATION_MS = 2600;

export default function App() {
  const { image, is_loading, error, load_file, clear_image } = use_watermark_image();
  const [settings, set_settings] = useState<WatermarkSettings>(DEFAULT_SETTINGS);
  const [notice, set_notice] = useState<Notice | null>(null);

  const update_settings = useCallback((patch: Partial<WatermarkSettings>) => {
    set_settings((previous) => ({ ...previous, ...patch }));
  }, []);

  const reset_settings = useCallback(() => {
    set_settings(DEFAULT_SETTINGS);
  }, []);

  const show_notice = useCallback((message: string, tone: 'success' | 'error') => {
    set_notice({ id: Date.now(), message, tone });
  }, []);

  const handle_image_select = useCallback(
    async (file: File) => {
      const is_loaded = await load_file(file);
      if (is_loaded) {
        show_notice('图片已加载，可开始调整水印', 'success');
      }
    },
    [load_file, show_notice],
  );

  useEffect(() => {
    if (!notice) {
      return;
    }
    const timer = window.setTimeout(() => set_notice(null), NOTICE_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [notice]);

  // 阻止窗口默认的拖拽行为，避免把图片拖进窗口时被浏览器直接打开
  useEffect(() => {
    const prevent_default = (event: DragEvent) => event.preventDefault();
    window.addEventListener('dragover', prevent_default);
    window.addEventListener('drop', prevent_default);
    return () => {
      window.removeEventListener('dragover', prevent_default);
      window.removeEventListener('drop', prevent_default);
    };
  }, []);

  return (
    <div className="app-shell">
      <AppHeader />
      <PrivacyBanner />

      <main className="app-main">
        <ControlPanel
          image={image}
          is_loading={is_loading}
          error={error}
          settings={settings}
          on_image_select={handle_image_select}
          on_clear_image={clear_image}
          on_settings_change={update_settings}
          on_reset_settings={reset_settings}
        />
        <PreviewPanel image={image} settings={settings} on_notice={show_notice} />
      </main>

      <AppFooter />

      {notice ? (
        <div className={`toast toast-${notice.tone}`} role="status">
          {notice.message}
        </div>
      ) : null}
    </div>
  );
}
