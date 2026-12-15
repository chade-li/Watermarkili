import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from './constants';
import {
  compute_anchor_point,
  compute_tile_cells,
  has_drawable_text,
  measure_text_block,
  resolve_font_size,
  resolve_text_lines,
} from './watermark_layout';

const measure_by_length = (text: string) => text.length * 10;

describe('resolve_font_size', () => {
  it('按图片短边计算字号', () => {
    expect(resolve_font_size(2000, 1000, 0.05)).toBe(50);
  });

  it('比例越界时收敛到边界值', () => {
    expect(resolve_font_size(2000, 1000, 0.001)).toBe(20);
    expect(resolve_font_size(2000, 1000, 0.9)).toBe(200);
  });

  it('小图片上保底字号不为 0', () => {
    expect(resolve_font_size(200, 200, 0.02)).toBe(10);
  });
});

describe('resolve_text_lines', () => {
  it('保留有效行并去掉末尾空行', () => {
    expect(resolve_text_lines('第一行\n第二行\n\n')).toEqual(['第一行', '第二行']);
  });

  it('空文本返回空数组', () => {
    expect(resolve_text_lines('   ')).toEqual([]);
    expect(resolve_text_lines('')).toEqual([]);
  });
});

describe('measure_text_block', () => {
  it('宽度取最长一行，高度按行数与行高累加', () => {
    const metrics = measure_text_block(['abc', 'abcde'], 20, measure_by_length);
    expect(metrics.width).toBe(50);
    expect(metrics.height).toBeCloseTo(52);
    expect(metrics.line_height).toBeCloseTo(26);
    expect(metrics.line_count).toBe(2);
  });
});

describe('compute_tile_cells', () => {
  const image_width = 800;
  const image_height = 600;
  const font_size = 40;
  const text_block = measure_text_block(['水印灵'], font_size, measure_by_length);

  it('平铺落点能覆盖旋转后的图片四角', () => {
    const cells = compute_tile_cells(
      image_width,
      image_height,
      text_block,
      font_size,
      5,
      -30,
    );
    expect(cells.length).toBeGreaterThan(0);

    const column_positions = [...new Set(cells.map((cell) => cell.x))].sort((a, b) => a - b);
    const row_positions = [...new Set(cells.map((cell) => cell.y))].sort((a, b) => a - b);
    const column_spacing = column_positions[1] - column_positions[0];
    const row_spacing = row_positions[1] - row_positions[0];

    const radians = (-30 * Math.PI) / 180;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);
    const corners = [
      [0, 0],
      [image_width, 0],
      [0, image_height],
      [image_width, image_height],
    ];

    const nearest_distance = (value: number, positions: number[]) =>
      positions.reduce(
        (min, position) => Math.min(min, Math.abs(position - value)),
        Number.POSITIVE_INFINITY,
      );

    for (const [corner_x, corner_y] of corners) {
      const offset_x = corner_x - image_width / 2;
      const offset_y = corner_y - image_height / 2;
      const rotated_x = offset_x * cos - offset_y * sin;
      const rotated_y = offset_x * sin + offset_y * cos;

      expect(nearest_distance(rotated_x, column_positions)).toBeLessThanOrEqual(
        column_spacing / 2 + 1e-6,
      );
      expect(nearest_distance(rotated_y, row_positions)).toBeLessThanOrEqual(
        row_spacing / 2 + 1e-6,
      );
    }
  });

  it('密集度越高，水印数量越多', () => {
    const sparse_cells = compute_tile_cells(image_width, image_height, text_block, font_size, 1, 0);
    const dense_cells = compute_tile_cells(image_width, image_height, text_block, font_size, 10, 0);
    expect(dense_cells.length).toBeGreaterThan(sparse_cells.length);
  });

  it('倾斜 90 度时按旋转后的包围范围铺满', () => {
    const cells = compute_tile_cells(image_width, image_height, text_block, font_size, 5, 90);
    const rotated_span_y = image_width / 2;
    const max_abs_y = cells.reduce((max, cell) => Math.max(max, Math.abs(cell.y)), 0);
    expect(max_abs_y).toBeGreaterThanOrEqual(rotated_span_y);
  });
});

describe('compute_anchor_point', () => {
  const text_block = measure_text_block(['水印灵'], 40, measure_by_length);
  const image_width = 1000;
  const image_height = 800;

  it('左上角与右下角按边距对齐', () => {
    expect(compute_anchor_point(image_width, image_height, 'top_left', text_block, 40)).toEqual({
      x: 47,
      y: 58,
    });
    expect(
      compute_anchor_point(image_width, image_height, 'bottom_right', text_block, 40),
    ).toEqual({ x: 953, y: 742 });
  });

  it('居中定位落在图片中心', () => {
    expect(compute_anchor_point(image_width, image_height, 'center', text_block, 40)).toEqual({
      x: 500,
      y: 400,
    });
  });
});

describe('has_drawable_text', () => {
  it('识别空白水印文本', () => {
    expect(has_drawable_text(DEFAULT_SETTINGS)).toBe(true);
    expect(has_drawable_text({ ...DEFAULT_SETTINGS, text: '\n\n' })).toBe(false);
    expect(has_drawable_text({ ...DEFAULT_SETTINGS, text: '' })).toBe(false);
  });
});
