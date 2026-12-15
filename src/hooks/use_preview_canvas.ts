import { useEffect, useRef } from 'react';
import { render_preview } from '../lib/watermark_renderer';
import type { WatermarkImage, WatermarkSettings } from '../types/watermark';

/**
 * 把图片与水印渲染到预览画布，并在容器尺寸变化时重绘。
 *
 * 使用 requestAnimationFrame 合并高频重绘：拖动滑块时每帧最多绘制一次，
 * 避免长图、大图上出现卡顿。
 */
export function use_preview_canvas(
  image: WatermarkImage | null,
  settings: WatermarkSettings,
) {
  const canvas_ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvas_ref.current;
    if (!canvas || !image) {
      return;
    }

    let frame_id = 0;

    const draw = () => {
      frame_id = 0;
      render_preview(canvas, image, settings);
    };

    const schedule_draw = () => {
      if (frame_id !== 0) {
        cancelAnimationFrame(frame_id);
      }
      frame_id = requestAnimationFrame(draw);
    };

    schedule_draw();

    const observer = new ResizeObserver(schedule_draw);
    observer.observe(canvas);

    return () => {
      observer.disconnect();
      if (frame_id !== 0) {
        cancelAnimationFrame(frame_id);
      }
    };
  }, [image, settings]);

  return canvas_ref;
}
