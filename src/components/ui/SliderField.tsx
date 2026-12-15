import type { CSSProperties } from 'react';

interface SliderFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display_value: string;
  hint?: string;
  disabled?: boolean;
  on_change: (value: number) => void;
}

/** 通用滑块控件：左侧标题、右侧当前值，底部可选说明 */
export function SliderField(props: SliderFieldProps) {
  const {
    label,
    value,
    min,
    max,
    step,
    display_value,
    hint,
    disabled = false,
    on_change,
  } = props;

  const progress = max > min ? ((value - min) / (max - min)) * 100 : 0;
  const slider_style = {
    '--slider-progress': `${progress}%`,
  } as CSSProperties;

  return (
    <div className={`slider-field${disabled ? ' is-disabled' : ''}`}>
      <div className="field-header">
        <span className="field-label">{label}</span>
        <span className="field-value">{display_value}</span>
      </div>
      <input
        className="slider-input"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        style={slider_style}
        aria-label={label}
        onChange={(event) => on_change(Number(event.target.value))}
      />
      {hint ? <p className="field-hint">{hint}</p> : null}
    </div>
  );
}
