interface TextAreaFieldProps {
  value: string;
  placeholder: string;
  max_length: number;
  on_change: (value: string) => void;
}

/** 水印文本输入框，支持多行 */
export function TextAreaField(props: TextAreaFieldProps) {
  const { value, placeholder, max_length, on_change } = props;

  return (
    <div className="textarea-field">
      <textarea
        className="textarea-input"
        value={value}
        rows={3}
        placeholder={placeholder}
        maxLength={max_length}
        aria-label="水印文本"
        onChange={(event) => on_change(event.target.value)}
      />
      <div className="textarea-footer">
        <span className="field-hint">支持换行，按行居中显示</span>
        <span className="textarea-counter">
          {value.length} / {max_length}
        </span>
      </div>
    </div>
  );
}
