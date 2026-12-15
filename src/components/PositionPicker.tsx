import { ANCHOR_OPTIONS } from '../lib/constants';
import type { WatermarkAnchor } from '../types/watermark';

interface PositionPickerProps {
  value: WatermarkAnchor;
  on_change: (value: WatermarkAnchor) => void;
}

/** 九宫格位置选择器，用于单个水印的定位 */
export function PositionPicker({ value, on_change }: PositionPickerProps) {
  const active_option = ANCHOR_OPTIONS.find((option) => option.value === value);

  return (
    <div className="position-field">
      <div className="field-header">
        <span className="field-label">水印位置</span>
        <span className="field-value">{active_option?.label ?? '居中'}</span>
      </div>
      <div className="position-picker" role="radiogroup" aria-label="水印位置">
        {ANCHOR_OPTIONS.map((option) => {
          const is_active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={is_active}
              aria-label={option.label}
              title={option.label}
              className={`position-cell${is_active ? ' is-active' : ''}`}
              onClick={() => on_change(option.value)}
            >
              <span className="position-dot" aria-hidden="true" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
