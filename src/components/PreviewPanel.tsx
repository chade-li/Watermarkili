import { useState } from 'react';
import { use_preview_canvas } from '../hooks/use_preview_canvas';
import { save_watermarked_image } from '../lib/export_image';
import { format_file_size } from '../lib/image_file';
import type { WatermarkImage, WatermarkSettings } from '../types/watermark';

interface PreviewPanelProps {
  image: WatermarkImage | null;
  settings: WatermarkSettings;
  on_notice: (message: string, tone: 'success' | 'error') => void;
}

/** 右侧预览区：实时画布 + 导出按钮 */
export function PreviewPanel({ image, settings, on_notice }: PreviewPanelProps) {
  const canvas_ref = use_preview_canvas(image, settings);
  const [is_exporting, set_is_exporting] = useState(false);

  const handle_download = async () => {
    if (!image || is_exporting) {
      return;
    }
    set_is_exporting(true);
    try {
      const status = await save_watermarked_image(image, settings);
      if (status === 'saved') {
        on_notice('图片已保存到本地', 'success');
      }
    } catch (export_error) {
      const message = export_error instanceof Error ? export_error.message : '图片导出失败';
      on_notice(message, 'error');
    } finally {
      set_is_exporting(false);
    }
  };

  return (
    <section className="preview-panel">
      <header className="preview-header">
        <div className="preview-heading">
          <h2>预览</h2>
          {image ? (
            <p className="preview-meta">
              {image.width} × {image.height} px · {format_file_size(image.file_size)}
            </p>
          ) : (
            <p className="preview-meta">选择图片后即可实时查看效果</p>
          )}
        </div>
        <button
          type="button"
          className="primary-button"
          disabled={!image || is_exporting}
          onClick={handle_download}
        >
          {is_exporting ? '正在导出…' : '下载水印图片'}
        </button>
      </header>

      <div className={`preview-stage${image ? '' : ' is-empty'}`}>
        {image ? (
          <canvas ref={canvas_ref} className="preview-canvas" />
        ) : (
          <div className="preview-empty">
            <div className="preview-empty-icon" aria-hidden="true">
              水
            </div>
            <h3>三步完成图片加水印</h3>
            <ol className="preview-steps">
              <li>选择一张本地图片</li>
              <li>调整水印文案与样式</li>
              <li>下载带水印的图片</li>
            </ol>
            <p className="preview-empty-hint">
              支持全图平铺与九宫格定位，字号、颜色、透明度、倾斜度、密集度均可微调。
            </p>
          </div>
        )}
      </div>

      <p className="preview-tip">
        {image
          ? `导出分辨率与原图一致（${image.width} × ${image.height}），不会修改原始文件。`
          : '所有处理都在本机完成，导出前可以随时调整参数。'}
      </p>
    </section>
  );
}
