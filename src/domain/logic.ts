/**
 * 色コード変換の純粋な計算（spec.md「変換の仕様」参照）。
 * HEX は #RGB / #RRGGBB（# 省略可、大文字小文字不問）、RGB は各成分 0〜255 の整数。
 */

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

/** HEX 文字列を RGB に変換する。不正な形式なら null。 */
export function parseHex(hex: string): RgbColor | null {
  const normalized = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(normalized)) {
    const [r, g, b] = [...normalized].map((ch) => parseInt(ch + ch, 16));
    return { r, g, b };
  }
  if (/^[0-9a-fA-F]{6}$/.test(normalized)) {
    return {
      r: parseInt(normalized.slice(0, 2), 16),
      g: parseInt(normalized.slice(2, 4), 16),
      b: parseInt(normalized.slice(4, 6), 16),
    };
  }
  return null;
}

/** RGB 成分が 0〜255 の整数かどうか。 */
export function isValidComponent(value: number | null): value is number {
  return value !== null && Number.isInteger(value) && value >= 0 && value <= 255;
}

/** RGB を #rrggbb 形式（小文字）に変換する。不正な成分があれば null。 */
export function rgbToHex(r: number | null, g: number | null, b: number | null): string | null {
  if (!isValidComponent(r) || !isValidComponent(g) || !isValidComponent(b)) return null;
  const part = (value: number) => value.toString(16).padStart(2, '0');
  return `#${part(r)}${part(g)}${part(b)}`;
}

/** HEX を #rrggbb 形式（小文字）に正規化する。不正なら null。 */
export function normalizeHex(hex: string): string | null {
  const rgb = parseHex(hex);
  return rgb ? rgbToHex(rgb.r, rgb.g, rgb.b) : null;
}

/** RGB を「rgb(r, g, b)」形式にする。不正な成分があれば「—」。 */
export function formatRgb(r: number | null, g: number | null, b: number | null): string {
  if (!isValidComponent(r) || !isValidComponent(g) || !isValidComponent(b)) return '—';
  return `rgb(${r}, ${g}, ${b})`;
}
