import type { WatermarkImage } from '../types/watermark';

/**
 * 解码用户选择的图片文件。
 *
 * 使用 createImageBitmap 而不是 <img>：
 * 1. 直接拿到可绘制位图，预览与导出共用同一份数据；
 * 2. 通过 imageOrientation: 'from-image' 让带 EXIF 方向的手机照片自动摆正。
 */
export async function decode_image_file(file: File): Promise<WatermarkImage> {
  if (!file.type.startsWith('image/')) {
    throw new Error(`「${file.name}」不是图片文件`);
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new Error('图片解码失败，请换一张图片或先转换为 PNG / JPEG 格式');
  }

  if (bitmap.width === 0 || bitmap.height === 0) {
    bitmap.close();
    throw new Error('图片尺寸异常，无法处理');
  }

  return {
    bitmap,
    file_name: file.name,
    width: bitmap.width,
    height: bitmap.height,
    mime_type: file.type,
    file_size: file.size,
  };
}

/** 把字节数格式化成易读的文本 */
export function format_file_size(size_in_bytes: number): string {
  if (size_in_bytes < 1024) {
    return `${size_in_bytes} B`;
  }
  const size_in_kb = size_in_bytes / 1024;
  if (size_in_kb < 1024) {
    return `${size_in_kb.toFixed(1)} KB`;
  }
  return `${(size_in_kb / 1024).toFixed(2)} MB`;
}
