/** 水印排版模式：平铺 / 单个 */
export type WatermarkLayoutMode = 'tile' | 'single';

/** 单个水印在图片中的九宫格定位点 */
export type WatermarkAnchor =
  | 'top_left'
  | 'top_center'
  | 'top_right'
  | 'middle_left'
  | 'center'
  | 'middle_right'
  | 'bottom_left'
  | 'bottom_center'
  | 'bottom_right';

/**
 * 水印参数集合。
 *
 * 这里的尺寸类参数全部使用"相对值"，而不是绝对像素：
 * 同一套参数在低分辨率预览图和高分辨率原图上得到一致的视觉效果。
 */
export interface WatermarkSettings {
  /** 水印文本，支持换行 */
  text: string;
  /** 水印颜色，十六进制色值，如 #ffffff */
  color: string;
  /** 字号占图片短边的比例，范围见 FONT_SIZE_RANGE */
  font_size_ratio: number;
  /** 透明度，0~1，数值越大越透明：0 为完全不透明，1 为完全看不见 */
  transparency: number;
  /** 倾斜角度，单位度，负值表示逆时针 */
  rotation: number;
  /** 平铺密集度，数值越大水印越密，范围见 DENSITY_RANGE */
  density: number;
  /** 排版模式 */
  layout: WatermarkLayoutMode;
  /** 单个水印的定位点，仅 layout 为 single 时生效 */
  anchor: WatermarkAnchor;
}

/** 已解码、可直接用于 Canvas 绘制的图片 */
export interface WatermarkImage {
  /** 解码后的位图（已按 EXIF 方向摆正） */
  bitmap: ImageBitmap;
  /** 原始文件名，用于生成导出文件名 */
  file_name: string;
  /** 图片自然宽度（像素） */
  width: number;
  /** 图片自然高度（像素） */
  height: number;
  /** 原始 MIME 类型，如 image/jpeg */
  mime_type: string;
  /** 原始文件体积（字节） */
  file_size: number;
}
