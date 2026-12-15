import { invoke, isTauri } from '@tauri-apps/api/core';
import { save } from '@tauri-apps/plugin-dialog';
import { EXPORT_FORMATS, EXPORT_QUALITY } from './constants';
import { draw_watermark } from './watermark_renderer';
import type { WatermarkImage, WatermarkSettings } from '../types/watermark';

export type SaveStatus = 'saved' | 'cancelled';

interface WatermarkedBlob {
  blob: Blob;
  extension: string;
}

/** 依据原图 MIME 选择导出格式，不支持的类型统一回退为 PNG */
function resolve_export_format(mime_type: string): { mime: string; extension: string } {
  return EXPORT_FORMATS[mime_type] ?? EXPORT_FORMATS['image/png'];
}

function canvas_to_blob(canvas: HTMLCanvasElement, mime: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('图片导出失败，请重试'));
        }
      },
      mime,
      EXPORT_QUALITY,
    );
  });
}

/**
 * 以原图分辨率离屏绘制一张带水印的图片。
 * 导出始终使用图片自然尺寸，保证输出清晰度不受预览区域大小影响。
 */
export async function create_watermarked_blob(
  image: WatermarkImage,
  settings: WatermarkSettings,
): Promise<WatermarkedBlob> {
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('当前环境不支持 Canvas 2D，无法导出图片');
  }

  ctx.drawImage(image.bitmap, 0, 0);
  draw_watermark(ctx, image.width, image.height, settings);

  const format = resolve_export_format(image.mime_type);
  const blob = await canvas_to_blob(canvas, format.mime);
  return { blob, extension: format.extension };
}

/** 导出文件名后缀，用于标识图片由本工具处理 */
const OUTPUT_FILE_SUFFIX = 'Watermarkili';

/** 基名允许保留的字符：中英文、数字、连字符、下划线；其余（空格、括号、标点、emoji 等）一律剔除 */
const UNSAFE_FILE_NAME_PATTERN = /[^\p{L}\p{N}_-]+/gu;

/** 基名最大长度：Windows 单个文件名上限 255 字节，中文占 3 字节，这里留足余量 */
const MAX_FILE_BASE_NAME_LENGTH = 60;

/** 剔除文件名中的特殊字符，并去掉首尾的连字符与下划线 */
function sanitize_file_base_name(base_name: string): string {
  const cleaned = base_name.replace(UNSAFE_FILE_NAME_PATTERN, '').replace(/^[-_]+|[-_]+$/g, '');
  return cleaned.slice(0, MAX_FILE_BASE_NAME_LENGTH);
}

/** 生成导出文件名，如 测试 图(1).jpg -> 测试图1-Watermarkili.jpg */
export function build_output_file_name(file_name: string, extension: string): string {
  const base_name = file_name.replace(/\.[^.]+$/, '');
  const safe_base_name = sanitize_file_base_name(base_name) || 'image';
  return `${safe_base_name}-${OUTPUT_FILE_SUFFIX}.${extension}`;
}

/** Blob 转 base64，用于通过 Tauri IPC 传给 Rust 侧写文件 */
async function blob_to_base64(blob: Blob): Promise<string> {
  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const chunk_size = 0x8000;
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += chunk_size) {
    const chunk = bytes.subarray(offset, offset + chunk_size);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

/** 纯 Web 环境（浏览器预览）下用 a 标签触发下载 */
function download_blob_in_browser(blob: Blob, file_name: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = file_name;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

/**
 * 保存带水印的图片。
 *
 * - Tauri 环境：弹出系统保存对话框，通过 Rust 命令写入文件；
 * - 浏览器环境：直接触发浏览器下载，方便独立调试前端。
 */
export async function save_watermarked_image(
  image: WatermarkImage,
  settings: WatermarkSettings,
): Promise<SaveStatus> {
  const { blob, extension } = await create_watermarked_blob(image, settings);
  const file_name = build_output_file_name(image.file_name, extension);

  if (!isTauri()) {
    download_blob_in_browser(blob, file_name);
    return 'saved';
  }

  const target_path = await save({
    title: '保存水印图片',
    defaultPath: file_name,
    filters: [{ name: '图片', extensions: [extension] }],
  });
  if (!target_path) {
    return 'cancelled';
  }

  const data_base64 = await blob_to_base64(blob);
  await invoke('save_image_file', { path: target_path, dataBase64: data_base64 });
  return 'saved';
}
