import { describe, expect, it } from 'vitest';
import {
  analyze_color_input,
  format_rgb_code,
  hex_to_rgb,
  parse_color_input,
  rgb_to_hex,
} from './color';

describe('hex_to_rgb', () => {
  it('解析六位与小写简写', () => {
    expect(hex_to_rgb('#FFFFFF')).toEqual({ r: 255, g: 255, b: 255 });
    expect(hex_to_rgb('#f00')).toEqual({ r: 255, g: 0, b: 0 });
  });

  it('非法输入返回 null', () => {
    expect(hex_to_rgb('#ff')).toBeNull();
    expect(hex_to_rgb('rgb(0, 0, 0)')).toBeNull();
  });
});

describe('rgb_to_hex', () => {
  it('补齐两位数并输出小写', () => {
    expect(rgb_to_hex({ r: 255, g: 255, b: 255 })).toBe('#ffffff');
    expect(rgb_to_hex({ r: 1, g: 2, b: 3 })).toBe('#010203');
  });
});

describe('analyze_color_input', () => {
  it('识别 RGB 值的多种写法', () => {
    expect(parse_color_input('255, 255, 255')).toBe('#ffffff');
    expect(parse_color_input('255 255 255')).toBe('#ffffff');
    expect(parse_color_input('rgb(255, 255, 255)')).toBe('#ffffff');
    expect(parse_color_input('RGB(1,2,3)')).toBe('#010203');
  });

  it('识别十六进制写法', () => {
    expect(parse_color_input('#FFFFFF')).toBe('#ffffff');
    expect(parse_color_input('#f00')).toBe('#ff0000');
    expect(parse_color_input('00ff00')).toBe('#00ff00');
  });

  it('只输入了一个数字时不报错，视为未输完', () => {
    expect(analyze_color_input('255')).toEqual({ status: 'incomplete' });
    expect(analyze_color_input('255, 25')).toEqual({ status: 'incomplete' });
    expect(analyze_color_input('   ')).toEqual({ status: 'incomplete' });
  });

  it('通道越界或非数字视为非法', () => {
    expect(analyze_color_input('256, 0, 0').status).toBe('invalid');
    expect(analyze_color_input('1, 2, 3, 4').status).toBe('invalid');
    expect(analyze_color_input('红色').status).toBe('invalid');
    expect(analyze_color_input('12px, 0, 0').status).toBe('invalid');
  });
});

describe('format_rgb_code', () => {
  it('同时展示十六进制与 RGB 代码', () => {
    expect(format_rgb_code('#ffffff')).toBe('#FFFFFF · RGB(255, 255, 255)');
  });
});
