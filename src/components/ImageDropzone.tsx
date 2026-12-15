import { useRef, useState } from 'react';
import { format_file_size } from '../lib/image_file';
import type { WatermarkImage } from '../types/watermark';

interface ImageDropzoneProps {
  image: WatermarkImage | null;
  is_loading: boolean;
  on_select: (file: File) => void;
}

/** 图片选择区域：支持点击选择与拖拽放入 */
export function ImageDropzone({ image, is_loading, on_select }: ImageDropzoneProps) {
  const input_ref = useRef<HTMLInputElement | null>(null);
  const [is_dragging, set_is_dragging] = useState(false);

  const open_file_picker = () => {
    input_ref.current?.click();
  };

  const accept_files = (files: FileList | null) => {
    const first_file = files?.[0];
    if (first_file) {
      on_select(first_file);
    }
  };

  const dropzone_class = [
    'dropzone',
    image ? 'has-image' : '',
    is_dragging ? 'is-dragging' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={dropzone_class}>
      <input
        ref={input_ref}
        className="dropzone-input"
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"
        onChange={(event) => {
          accept_files(event.target.files);
          event.target.value = '';
        }}
      />

      <button
        type="button"
        className="dropzone-body"
        disabled={is_loading}
        onClick={open_file_picker}
        onDragOver={(event) => {
          event.preventDefault();
          set_is_dragging(true);
        }}
        onDragLeave={() => set_is_dragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          set_is_dragging(false);
          accept_files(event.dataTransfer.files);
        }}
      >
        {image ? (
          <>
            <span className="dropzone-icon" aria-hidden="true">
              🖼
            </span>
            <span className="dropzone-content">
              <span className="dropzone-title">{image.file_name}</span>
              <span className="dropzone-meta">
                {image.width} × {image.height} px · {format_file_size(image.file_size)}
              </span>
              <span className="dropzone-action">点击或拖入新图片可替换</span>
            </span>
          </>
        ) : (
          <>
            <span className="dropzone-icon" aria-hidden="true">
              ＋
            </span>
            <span className="dropzone-content">
              <span className="dropzone-title">
                {is_loading ? '正在读取图片…' : '点击选择图片'}
              </span>
              <span className="dropzone-meta">或将图片拖拽到此处</span>
              <span className="dropzone-action">支持 PNG / JPEG / WebP / GIF / BMP</span>
            </span>
          </>
        )}
      </button>
    </div>
  );
}
