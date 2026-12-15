import { useCallback, useRef, useState } from 'react';
import { decode_image_file } from '../lib/image_file';
import type { WatermarkImage } from '../types/watermark';

interface UseWatermarkImageResult {
  image: WatermarkImage | null;
  is_loading: boolean;
  error: string | null;
  load_file: (file: File) => Promise<boolean>;
  clear_image: () => void;
  clear_error: () => void;
}

/**
 * 管理当前选中的图片：解码、替换、释放位图内存。
 *
 * 组件卸载时不做 bitmap.close()：开发模式下 React StrictMode 会重复挂载，
 * 提前释放会让预览变空白。位图会随文档销毁一起回收。
 */
export function use_watermark_image(): UseWatermarkImageResult {
  const [image, set_image] = useState<WatermarkImage | null>(null);
  const [is_loading, set_is_loading] = useState(false);
  const [error, set_error] = useState<string | null>(null);
  const current_image_ref = useRef<WatermarkImage | null>(null);

  const release_current_image = useCallback(() => {
    current_image_ref.current?.bitmap.close();
    current_image_ref.current = null;
  }, []);

  const load_file = useCallback(async (file: File): Promise<boolean> => {
    set_is_loading(true);
    set_error(null);
    try {
      const next_image = await decode_image_file(file);
      release_current_image();
      current_image_ref.current = next_image;
      set_image(next_image);
      return true;
    } catch (load_error) {
      set_error(load_error instanceof Error ? load_error.message : '图片加载失败');
      return false;
    } finally {
      set_is_loading(false);
    }
  }, [release_current_image]);

  const clear_image = useCallback(() => {
    release_current_image();
    set_image(null);
    set_error(null);
  }, [release_current_image]);

  const clear_error = useCallback(() => set_error(null), []);

  return { image, is_loading, error, load_file, clear_image, clear_error };
}
