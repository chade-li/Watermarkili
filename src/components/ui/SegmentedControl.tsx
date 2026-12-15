interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  value: T;
  options: SegmentedOption<T>[];
  aria_label: string;
  on_change: (value: T) => void;
}

/** 通用的分段选择器，用于平铺 / 单个模式切换 */
export function SegmentedControl<T extends string>(props: SegmentedControlProps<T>) {
  const { value, options, aria_label, on_change } = props;

  return (
    <div className="segmented-control" role="radiogroup" aria-label={aria_label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          className={`segmented-item${option.value === value ? ' is-active' : ''}`}
          onClick={() => on_change(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
