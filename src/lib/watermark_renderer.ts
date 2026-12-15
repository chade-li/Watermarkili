import type { WatermarkImage, WatermarkSettings } from '../types/watermark';
import {
  build_font,
  clamp,
  compute_anchor_point,
  compute_tile_cells,
  measure_text_block,
  resolve_font_size,
  resolve_text_lines,
  type TextBlockMetrics,
} from './watermark_layout';

/** 水印文字的阴影，保证在浅色图片上依旧可读 */
const SHADOW_COLOR = 'rgba(0, 0, 0, 0.28)';
const SHADOW_BLUR_RATIO = 0.18;

/** 预览时允许的最大缩放倍数，避免小图被拉伸变糊 */
const MAX_PREVIEW_SCALE = 1;

/**
 * 在图片坐标系中绘制水印。
 *
 * 调用前不需要设置任何 transform：本函数会自行完成平移、旋转。
 * 因此同一套参数既可用于高分辨率导出，也可用于缩放后的预览。
 */
export function draw_watermark(
  ctx: CanvasRenderingContext2D,
  image_width: number,
  image_height: number,
  settings: WatermarkSettings,
): void {
  if (image_width <= 0 || image_height <= 0) {
    return;
  }

  const lines = resolve_text_lines(settings.text);
  if (lines.length === 0) {
    return;
  }

  const font_size = resolve_font_size(image_width, image_height, settings.font_size_ratio);

  ctx.save();
  ctx.font = build_font(font_size);

  const text_block = measure_text_block(
    lines,
    font_size,
    (line) => ctx.measureText(line).width,
  );

  ctx.fillStyle = settings.color;
  // 透明度越大越淡，Canvas 的 globalAlpha 是不透明度，这里取反
  ctx.globalAlpha = clamp(1 - settings.transparency, 0, 1);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = SHADOW_COLOR;
  ctx.shadowBlur = font_size * SHADOW_BLUR_RATIO;

  const radians = (settings.rotation * Math.PI) / 180;

  if (settings.layout === 'tile') {
    const cells = compute_tile_cells(
      image_width,
      image_height,
      text_block,
      font_size,
      settings.density,
      settings.rotation,
    );
    ctx.translate(image_width / 2, image_height / 2);
    ctx.rotate(radians);
    for (const cell of cells) {
      draw_text_block(ctx, lines, text_block, cell.x, cell.y);
    }
  } else {
    const point = compute_anchor_point(
      image_width,
      image_height,
      settings.anchor,
      text_block,
      font_size,
    );
    ctx.translate(point.x, point.y);
    ctx.rotate(radians);
    draw_text_block(ctx, lines, text_block, 0, 0);
  }

  ctx.restore();
}

/** 以给定中心点绘制多行文本块 */
function draw_text_block(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  metrics: TextBlockMetrics,
  center_x: number,
  center_y: number,
): void {
  const first_line_offset = -((metrics.line_count - 1) * metrics.line_height) / 2;
  lines.forEach((line, index) => {
    const offset_y = first_line_offset + index * metrics.line_height;
    ctx.fillText(line, center_x, center_y + offset_y);
  });
}

/**
 * 把图片等比缩放绘制到预览画布，并叠加水印。
 *
 * 画布尺寸按设备像素比放大，保证高分屏下不模糊；
 * 水印仍然在图片坐标系中绘制，所以预览与导出结果一致。
 */
export function render_preview(
  canvas: HTMLCanvasElement,
  image: WatermarkImage,
  settings: WatermarkSettings,
): void {
  const css_width = Math.max(canvas.clientWidth, 1);
  const css_height = Math.max(canvas.clientHeight, 1);
  const device_pixel_ratio = Math.min(window.devicePixelRatio || 1, 2);

  const pixel_width = Math.round(css_width * device_pixel_ratio);
  const pixel_height = Math.round(css_height * device_pixel_ratio);
  if (canvas.width !== pixel_width) {
    canvas.width = pixel_width;
  }
  if (canvas.height !== pixel_height) {
    canvas.height = pixel_height;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return;
  }

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const scale = Math.min(
    css_width / image.width,
    css_height / image.height,
    MAX_PREVIEW_SCALE,
  );
  const offset_x = (css_width - image.width * scale) / 2;
  const offset_y = (css_height - image.height * scale) / 2;

  ctx.setTransform(
    device_pixel_ratio * scale,
    0,
    0,
    device_pixel_ratio * scale,
    device_pixel_ratio * offset_x,
    device_pixel_ratio * offset_y,
  );

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image.bitmap, 0, 0);

  draw_watermark(ctx, image.width, image.height, settings);
}
