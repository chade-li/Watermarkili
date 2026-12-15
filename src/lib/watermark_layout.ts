import {
  ANCHOR_MARGIN_RATIO,
  DENSITY_RANGE,
  FONT_SIZE_RANGE,
  FONT_STACK,
  FONT_WEIGHT,
  MIN_FONT_SIZE,
} from './constants';
import type { WatermarkAnchor, WatermarkSettings } from '../types/watermark';

/** 文本行高（相对字号） */
export const LINE_HEIGHT_RATIO = 1.3;

/** 平铺时密集度越界后的兜底间距，避免除零或负间距 */
const MIN_GAP_RATIO = 0.8;
const MAX_GAP_RATIO = 1.9;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * 把"短边比例"换算成实际字号。
 * 用短边参与计算，保证横图、竖图、方图上的观感接近。
 */
export function resolve_font_size(
  image_width: number,
  image_height: number,
  font_size_ratio: number,
): number {
  const short_side = Math.min(image_width, image_height);
  const safe_ratio = clamp(font_size_ratio, FONT_SIZE_RANGE.min, FONT_SIZE_RANGE.max);
  return Math.max(MIN_FONT_SIZE, short_side * safe_ratio);
}

/** 生成 Canvas 字体字符串 */
export function build_font(font_size: number): string {
  return `${FONT_WEIGHT} ${font_size}px ${FONT_STACK}`;
}

/**
 * 拆分多行水印文本。
 * 仅保留有效行，避免用户误输入末尾空行导致整体偏移。
 */
export function resolve_text_lines(text: string): string[] {
  const lines = text.split(/\r?\n/).map((line) => line.trimEnd());
  while (lines.length > 0 && lines[lines.length - 1] === '') {
    lines.pop();
  }
  return lines;
}

export interface TextBlockMetrics {
  /** 最长一行的宽度 */
  width: number;
  /** 整个文本块的高度 */
  height: number;
  /** 单行行高 */
  line_height: number;
  /** 行数 */
  line_count: number;
  /** 每行的宽度，绘制时可复用 */
  line_widths: number[];
}

/**
 * 计算文本块的尺寸。
 * 文本测量依赖 Canvas 上下文，因此通过 measure_text 回调注入，
 * 保证该函数本身保持纯函数，便于单元测试。
 */
export function measure_text_block(
  lines: string[],
  font_size: number,
  measure_text: (text: string) => number,
): TextBlockMetrics {
  const line_height = font_size * LINE_HEIGHT_RATIO;
  const line_widths = lines.map((line) => measure_text(line));
  const width = line_widths.reduce((max, current) => Math.max(max, current), 0);

  return {
    width,
    height: lines.length * line_height,
    line_height,
    line_count: lines.length,
    line_widths,
  };
}

/** 水印单元格的位置，坐标系原点为图片中心、坐标轴随倾斜角度旋转 */
export interface WatermarkCell {
  x: number;
  y: number;
}

/**
 * 计算平铺模式下水印的落点。
 *
 * 思路：先把坐标系旋转到水印文字的书写方向，再在旋转后的坐标系里
 * 铺一层足够大的网格，保证无论怎么旋转都能盖满整张图片。
 */
export function compute_tile_cells(
  image_width: number,
  image_height: number,
  text_block: TextBlockMetrics,
  font_size: number,
  density: number,
  rotation_degrees: number,
): WatermarkCell[] {
  const radians = (rotation_degrees * Math.PI) / 180;
  const cos = Math.abs(Math.cos(radians));
  const sin = Math.abs(Math.sin(radians));

  // 图片四角旋转后在坐标轴上的最大投影，用于确定网格覆盖范围
  const half_span_x = (image_width / 2) * cos + (image_height / 2) * sin;
  const half_span_y = (image_width / 2) * sin + (image_height / 2) * cos;

  const safe_density = clamp(density, DENSITY_RANGE.min, DENSITY_RANGE.max);
  const density_ratio =
    (safe_density - DENSITY_RANGE.min) / (DENSITY_RANGE.max - DENSITY_RANGE.min);
  const gap_ratio = MAX_GAP_RATIO - density_ratio * (MAX_GAP_RATIO - MIN_GAP_RATIO);

  const cell_width = Math.max(text_block.width + font_size * gap_ratio, font_size * 2);
  const cell_height = Math.max(text_block.height + font_size * gap_ratio, font_size * 1.6);

  const column_count = Math.ceil((half_span_x * 2) / cell_width) + 2;
  const row_count = Math.ceil((half_span_y * 2) / cell_height) + 2;

  const start_x = -((column_count - 1) * cell_width) / 2;
  const start_y = -((row_count - 1) * cell_height) / 2;

  const cells: WatermarkCell[] = [];
  for (let row = 0; row < row_count; row += 1) {
    for (let column = 0; column < column_count; column += 1) {
      cells.push({
        x: start_x + column * cell_width,
        y: start_y + row * cell_height,
      });
    }
  }
  return cells;
}

/**
 * 计算单个水印的中心点（图片坐标系）。
 * 倾斜后文本的包围盒会变大，这里按文本块原始尺寸估算边距，
 * 对 MVP 场景足够，后续如需像素级贴边可再引入旋转包围盒计算。
 */
export function compute_anchor_point(
  image_width: number,
  image_height: number,
  anchor: WatermarkAnchor,
  text_block: TextBlockMetrics,
  font_size: number,
): WatermarkCell {
  const margin = Math.max(
    Math.min(image_width, image_height) * ANCHOR_MARGIN_RATIO,
    font_size * 0.5,
  );
  const left = margin + text_block.width / 2;
  const right = image_width - margin - text_block.width / 2;
  const center_x = image_width / 2;
  const top = margin + text_block.height / 2;
  const bottom = image_height - margin - text_block.height / 2;
  const center_y = image_height / 2;

  switch (anchor) {
    case 'top_left':
      return { x: left, y: top };
    case 'top_center':
      return { x: center_x, y: top };
    case 'top_right':
      return { x: right, y: top };
    case 'middle_left':
      return { x: left, y: center_y };
    case 'center':
      return { x: center_x, y: center_y };
    case 'middle_right':
      return { x: right, y: center_y };
    case 'bottom_left':
      return { x: left, y: bottom };
    case 'bottom_center':
      return { x: center_x, y: bottom };
    case 'bottom_right':
      return { x: right, y: bottom };
    default:
      return { x: center_x, y: center_y };
  }
}

/** 判断水印参数是否具备可绘制的内容 */
export function has_drawable_text(settings: WatermarkSettings): boolean {
  return resolve_text_lines(settings.text).length > 0;
}
