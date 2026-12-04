import type { Rgba } from './types';

const HEX6 = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;
const RGB = /^rgba?\(([^)]+)\)$/i;

function num(part: string, scale: number): number {
  return part.endsWith('%') ? (parseFloat(part) / 100) * scale : parseFloat(part);
}

/** Parse `#RRGGBB`, `rgb()` or `rgba()` (the forms getComputedStyle returns). */
export function parseColor(input: string): Rgba | null {
  const value = input.trim();
  const hex = HEX6.exec(value);
  if (hex) {
    const [, r = '', g = '', b = ''] = hex;
    return { r: parseInt(r, 16), g: parseInt(g, 16), b: parseInt(b, 16), a: 1 };
  }
  const body = RGB.exec(value)?.[1];
  if (!body) return null;
  const [r, g, b, alpha] = body.split(/[\s,/]+/).filter(Boolean);
  if (r === undefined || g === undefined || b === undefined) return null;
  const color = { r: num(r, 255), g: num(g, 255), b: num(b, 255), a: alpha === undefined ? 1 : num(alpha, 1) };
  return Object.values(color).some(Number.isNaN) ? null : color;
}

/** `#RRGGBB` of an opaque colour. */
export function toHex(c: Rgba): string {
  return (
    '#' +
    [c.r, c.g, c.b]
      .map((v) => Math.round(v).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function channel(v: number): number {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

/** WCAG 2.x relative luminance of an sRGB colour. */
export function relativeLuminance(c: Rgba): number {
  return 0.2126 * channel(c.r) + 0.7152 * channel(c.g) + 0.0722 * channel(c.b);
}

/** WCAG 2.x contrast ratio, truncated (not rounded) to 2 decimals as the contrast table requires. */
export function contrastRatio(a: Rgba | string, b: Rgba | string): number {
  const x = typeof a === 'string' ? parseColor(a) : a;
  const y = typeof b === 'string' ? parseColor(b) : b;
  if (!x || !y) throw new Error('contrastRatio: unreadable colour');
  const la = relativeLuminance(x);
  const lb = relativeLuminance(y);
  const raw = (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  return Math.floor(raw * 100 + 1e-9) / 100;
}
