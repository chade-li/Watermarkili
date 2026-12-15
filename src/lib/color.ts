/** RGB 三通道值，每个通道取 0-255 的整数 */
export interface RgbValue {
  r: number;
  g: number;
  b: number;
}

/** 输入解析状态：完整可用的颜色 / 还没输完 / 明确非法 */
export type ColorInputStatus = 'valid' | 'incomplete' | 'invalid';

export interface ColorInputResult {
  status: ColorInputStatus;
  /** 仅在 status 为 valid 时存在，格式固定为小写 #rrggbb */
  hex?: string;
}

/** #abc 这类三位简写必须带 #，否则单输 255 会被误判成简写色 */
const HEX_SHORT_PATTERN = /^#([0-9a-f]{3})$/i;

/** #aabbcc 或 aabbcc 六位写法 */
const HEX_LONG_PATTERN = /^#?([0-9a-f]{6})$/i;

/** 通道分隔符：逗号、空格、斜杠、分号都接受 */
const CHANNEL_SEPARATOR = /[\s,;/]+/;

/** 单个通道：1-3 位纯数字 */
const CHANNEL_PATTERN = /^\d{1,3}$/;

/** RGB 通道上限 */
const CHANNEL_MAX = 255;

/** 去掉 rgb() / rgba() 外壳与开头的 # */
function strip_wrapper(input: string): string {
  return input
    .trim()
    .replace(/^rgba?\s*\(/i, '')
    .replace(/\)$/, '')
    .replace(/^#/, '');
}

/** 把 #fff / #ffffff 解析成 RGB；非法返回 null */
export function hex_to_rgb(hex: string): RgbValue | null {
  const value = hex.trim();
  const short_match = value.match(HEX_SHORT_PATTERN);
  const long_match = value.match(HEX_LONG_PATTERN);
  const digits = short_match
    ? short_match[1]
        .split('')
        .map((char) => char + char)
        .join('')
    : long_match
      ? long_match[1]
      : null;

  if (!digits) {
    return null;
  }

  return {
    r: Number.parseInt(digits.slice(0, 2), 16),
    g: Number.parseInt(digits.slice(2, 4), 16),
    b: Number.parseInt(digits.slice(4, 6), 16),
  };
}

/** 把 RGB 转成小写 #rrggbb */
export function rgb_to_hex({ r, g, b }: RgbValue): string {
  const to_hex = (channel: number) => channel.toString(16).padStart(2, '0');
  return `#${to_hex(r)}${to_hex(g)}${to_hex(b)}`;
}

/** 输入框里展示的 RGB 文本，如 255, 255, 255 */
export function format_rgb_text({ r, g, b }: RgbValue): string {
  return `${r}, ${g}, ${b}`;
}

/** 界面上展示的显式 RGB 代码，如 #FFFFFF · RGB(255, 255, 255) */
export function format_rgb_code(hex: string): string {
  const rgb = hex_to_rgb(hex);
  if (!rgb) {
    return hex.toUpperCase();
  }
  return `${hex.toUpperCase()} · RGB(${format_rgb_text(rgb)})`;
}

/**
 * 解析用户手输的颜色。
 * 支持 #fff / #ffffff / ffffff / 255,255,255 / 255 255 255 / rgb(255, 255, 255)，
 * 并区分「还没输完」（不报错）与「明确非法」（提示用户）。
 */
export function analyze_color_input(input: string): ColorInputResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return { status: 'incomplete' };
  }

  const is_hex_input =
    HEX_SHORT_PATTERN.test(trimmed) || HEX_LONG_PATTERN.test(trimmed);
  if (is_hex_input) {
    const rgb = hex_to_rgb(trimmed);
    if (rgb) {
      return { status: 'valid', hex: rgb_to_hex(rgb) };
    }
  }

  const tokens = strip_wrapper(trimmed)
    .split(CHANNEL_SEPARATOR)
    .filter((token) => token !== '');
  if (tokens.length > 3) {
    return { status: 'invalid' };
  }

  const channels: number[] = [];
  for (const token of tokens) {
    if (!CHANNEL_PATTERN.test(token)) {
      return { status: 'invalid' };
    }
    const channel = Number(token);
    if (channel > CHANNEL_MAX) {
      return { status: 'invalid' };
    }
    channels.push(channel);
  }

  if (channels.length < 3) {
    return { status: 'incomplete' };
  }

  return {
    status: 'valid',
    hex: rgb_to_hex({ r: channels[0], g: channels[1], b: channels[2] }),
  };
}

/** 解析用户输入的颜色，返回 #rrggbb；未输完或非法时返回 null */
export function parse_color_input(input: string): string | null {
  const result = analyze_color_input(input);
  return result.status === 'valid' ? (result.hex ?? null) : null;
}
