import { useState, type CSSProperties } from 'react';
import { COLOR_PRESETS } from '../../lib/constants';
import {
  analyze_color_input,
  format_rgb_code,
  format_rgb_text,
  hex_to_rgb,
  parse_color_input,
} from '../../lib/color';

interface ColorFieldProps {
  value: string;
  on_change: (value: string) => void;
}

/** 把 #rrggbb 转成输入框里的文本，如 255, 255, 255 */
function to_rgb_text(value: string): string {
  const rgb = hex_to_rgb(value);
  return rgb ? format_rgb_text(rgb) : value.toUpperCase();
}

/** 水印颜色：常用色板 + 系统取色器 + RGB 值直接输入 */
export function ColorField({ value, on_change }: ColorFieldProps) {
  const normalized_value = value.toLowerCase();
  const [rgb_draft, set_rgb_draft] = useState(() => to_rgb_text(value));
  const [synced_value, set_synced_value] = useState(value);

  // 颜色被色板或取色器改动时，同步刷新输入框；用户自己输入的结果不回写，避免打字时被打断
  if (value !== synced_value) {
    set_synced_value(value);
    if (analyze_color_input(rgb_draft).hex !== normalized_value) {
      set_rgb_draft(to_rgb_text(value));
    }
  }

  const input_status = analyze_color_input(rgb_draft).status;
  const is_invalid = input_status === 'invalid';

  function handle_rgb_change(next_value: string) {
    set_rgb_draft(next_value);
    const hex = parse_color_input(next_value);
    if (hex) {
      on_change(hex);
    }
  }

  function handle_rgb_blur() {
    if (input_status === 'incomplete') {
      set_rgb_draft(to_rgb_text(value));
    }
  }

  return (
    <div className="color-field">
      <div className="color-swatches">
        {COLOR_PRESETS.map((color) => {
          const is_active = color.toLowerCase() === normalized_value;
          const swatch_style = { '--swatch-color': color } as CSSProperties;
          return (
            <button
              key={color}
              type="button"
              className={`color-swatch${is_active ? ' is-active' : ''}`}
              style={swatch_style}
              title={format_rgb_code(color)}
              aria-label={`使用颜色 ${format_rgb_code(color)}`}
              aria-pressed={is_active}
              onClick={() => on_change(color)}
            />
          );
        })}
      </div>
      <div className="color-picker-row">
        <label className="color-custom" title="用系统取色器挑选颜色">
          <span className="color-custom-preview" style={{ backgroundColor: value }} />
          <span className="color-custom-value">{value.toUpperCase()}</span>
          <input
            type="color"
            value={value}
            aria-label="自定义水印颜色"
            onChange={(event) => on_change(event.target.value)}
          />
        </label>
        <label className={`color-rgb-input${is_invalid ? ' is-invalid' : ''}`}>
          <span className="color-rgb-prefix">RGB</span>
          <input
            type="text"
            value={rgb_draft}
            spellCheck={false}
            placeholder="255, 255, 255"
            aria-label="输入水印颜色的 RGB 值"
            aria-invalid={is_invalid}
            onChange={(event) => handle_rgb_change(event.target.value)}
            onBlur={handle_rgb_blur}
          />
        </label>
      </div>
      <p className={`field-hint${is_invalid ? ' is-danger' : ''}`}>
        {is_invalid
          ? 'RGB 值需为 0-255 的三个数字，如 255, 255, 255'
          : '支持 RGB 值（255, 255, 255）、rgb(255, 255, 255) 与 #FFFFFF'}
      </p>
    </div>
  );
}
