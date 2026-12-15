import { DEFAULT_WATERMARK_TEXT, DENSITY_RANGE, FONT_SIZE_RANGE, ROTATION_RANGE, TRANSPARENCY_RANGE } from '../lib/constants';
import type { WatermarkImage, WatermarkSettings } from '../types/watermark';
import { ImageDropzone } from './ImageDropzone';
import { PositionPicker } from './PositionPicker';
import { ColorField } from './ui/ColorField';
import { SegmentedControl } from './ui/SegmentedControl';
import { SliderField } from './ui/SliderField';
import { TextAreaField } from './ui/TextAreaField';

interface ControlPanelProps {
  image: WatermarkImage | null;
  is_loading: boolean;
  error: string | null;
  settings: WatermarkSettings;
  on_image_select: (file: File) => void;
  on_clear_image: () => void;
  on_settings_change: (patch: Partial<WatermarkSettings>) => void;
  on_reset_settings: () => void;
}

const MAX_TEXT_LENGTH = 120;

/** 左侧参数面板：选图、文案、样式、布局 */
export function ControlPanel(props: ControlPanelProps) {
  const {
    image,
    is_loading,
    error,
    settings,
    on_image_select,
    on_clear_image,
    on_settings_change,
    on_reset_settings,
  } = props;

  const font_size_percent = Math.round(settings.font_size_ratio * 100);
  const transparency_percent = Math.round(settings.transparency * 100);

  return (
    <aside className="control-panel">
      <section className="panel-section">
        <header className="section-header">
          <h2>1. 选择图片</h2>
          {image ? (
            <button type="button" className="text-button" onClick={on_clear_image}>
              移除
            </button>
          ) : null}
        </header>
        <ImageDropzone image={image} is_loading={is_loading} on_select={on_image_select} />
        {error ? <p className="inline-error">{error}</p> : null}
      </section>

      <section className="panel-section">
        <header className="section-header">
          <h2>2. 水印内容</h2>
          <button
            type="button"
            className="text-button"
            onClick={() => on_settings_change({ text: DEFAULT_WATERMARK_TEXT })}
          >
            恢复默认文案
          </button>
        </header>
        <TextAreaField
          value={settings.text}
          placeholder={DEFAULT_WATERMARK_TEXT}
          max_length={MAX_TEXT_LENGTH}
          on_change={(text) => on_settings_change({ text })}
        />
      </section>

      <section className="panel-section">
        <header className="section-header">
          <h2>3. 样式</h2>
        </header>
        <ColorField
          value={settings.color}
          on_change={(color) => on_settings_change({ color })}
        />
        <SliderField
          label="字号"
          value={settings.font_size_ratio}
          min={FONT_SIZE_RANGE.min}
          max={FONT_SIZE_RANGE.max}
          step={FONT_SIZE_RANGE.step}
          display_value={`短边的 ${font_size_percent}%`}
          hint="字号按图片短边比例计算，换图后大小观感一致"
          on_change={(font_size_ratio) => on_settings_change({ font_size_ratio })}
        />
        <SliderField
          label="透明度"
          value={settings.transparency}
          min={TRANSPARENCY_RANGE.min}
          max={TRANSPARENCY_RANGE.max}
          step={TRANSPARENCY_RANGE.step}
          display_value={`${transparency_percent}%`}
          hint="数值越大水印越淡，0% 为完全不透明"
          on_change={(transparency) => on_settings_change({ transparency })}
        />
      </section>

      <section className="panel-section">
        <header className="section-header">
          <h2>4. 布局</h2>
        </header>
        <SegmentedControl
          value={settings.layout}
          aria_label="水印排版模式"
          options={[
            { value: 'tile', label: '平铺全图' },
            { value: 'single', label: '单个水印' },
          ]}
          on_change={(layout) => on_settings_change({ layout })}
        />

        {settings.layout === 'single' ? (
          <PositionPicker
            value={settings.anchor}
            on_change={(anchor) => on_settings_change({ anchor })}
          />
        ) : (
          <p className="field-hint">平铺模式会自动铺满整张图片</p>
        )}

        <SliderField
          label="倾斜度"
          value={settings.rotation}
          min={ROTATION_RANGE.min}
          max={ROTATION_RANGE.max}
          step={ROTATION_RANGE.step}
          display_value={`${settings.rotation}°`}
          on_change={(rotation) => on_settings_change({ rotation })}
        />
        <SliderField
          label="密集度"
          value={settings.density}
          min={DENSITY_RANGE.min}
          max={DENSITY_RANGE.max}
          step={DENSITY_RANGE.step}
          display_value={`${settings.density} / ${DENSITY_RANGE.max}`}
          hint="仅平铺模式生效，数值越大水印越密"
          disabled={settings.layout !== 'tile'}
          on_change={(density) => on_settings_change({ density })}
        />
      </section>

      <button type="button" className="ghost-button" onClick={on_reset_settings}>
        恢复全部默认参数
      </button>
    </aside>
  );
}
