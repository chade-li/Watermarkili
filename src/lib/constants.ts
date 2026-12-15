import type { WatermarkAnchor, WatermarkSettings } from '../types/watermark';

/** 默认水印文案 */
export const DEFAULT_WATERMARK_TEXT = '测试水印文本可修改';

/** 默认水印参数 */
export const DEFAULT_SETTINGS: WatermarkSettings = {
  text: DEFAULT_WATERMARK_TEXT,
  color: '#ffffff',
  font_size_ratio: 0.06,
  transparency: 0.65,
  rotation: -30,
  density: 5,
  layout: 'tile',
  anchor: 'bottom_right',
};

/** 常用颜色快捷选择：灰阶 5 色 + 常用彩色 11 色 */
export const COLOR_PRESETS: string[] = [
  '#ffffff',
  '#d9d9d9',
  '#8c8c8c',
  '#595959',
  '#000000',
  '#ff4d4f',
  '#ff7a45',
  '#faad14',
  '#fadb14',
  '#a0d911',
  '#52c41a',
  '#13c2c2',
  '#1677ff',
  '#2f54eb',
  '#722ed1',
  '#eb2f96',
];

/** 水印字体，优先使用系统中文字体，避免打包体积膨胀 */
export const FONT_STACK =
  '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", "Segoe UI", sans-serif';

/** 水印字重 */
export const FONT_WEIGHT = 600;

/** 字号占图片短边的比例范围 */
export const FONT_SIZE_RANGE = { min: 0.02, max: 0.2, step: 0.005 } as const;

/** 透明度范围：数值越大越透明 */
export const TRANSPARENCY_RANGE = { min: 0, max: 1, step: 0.01 } as const;

/** 倾斜角度范围 */
export const ROTATION_RANGE = { min: -90, max: 90, step: 1 } as const;

/** 密集度范围 */
export const DENSITY_RANGE = { min: 1, max: 10, step: 1 } as const;

/** 字号下限（像素），避免极小图片上字号退化为 0 */
export const MIN_FONT_SIZE = 10;

/** 单个水印与图片边缘的最小间距（占图片短边比例） */
export const ANCHOR_MARGIN_RATIO = 0.04;

/** 九宫格定位点列表，顺序与界面上的 3x3 选择器一致 */
export const ANCHOR_OPTIONS: { value: WatermarkAnchor; label: string }[] = [
  { value: 'top_left', label: '左上' },
  { value: 'top_center', label: '上中' },
  { value: 'top_right', label: '右上' },
  { value: 'middle_left', label: '左中' },
  { value: 'center', label: '居中' },
  { value: 'middle_right', label: '右中' },
  { value: 'bottom_left', label: '左下' },
  { value: 'bottom_center', label: '下中' },
  { value: 'bottom_right', label: '右下' },
];

/** 支持导出的 MIME 类型与文件扩展名映射 */
export const EXPORT_FORMATS: Record<string, { mime: string; extension: string }> = {
  'image/png': { mime: 'image/png', extension: 'png' },
  'image/jpeg': { mime: 'image/jpeg', extension: 'jpg' },
  'image/webp': { mime: 'image/webp', extension: 'webp' },
};

/** JPEG / WebP 有损导出质量 */
export const EXPORT_QUALITY = 0.92;
