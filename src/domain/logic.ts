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

/**
 * ランダムな RGB 色を生成する。乱数源は差し替え可能（テスト用）。
 * 乱数が 1 を返しても成分が 255 を超えないよう丸める。
 */
export function randomRgb(random: () => number = Math.random): RgbColor {
  const component = () => Math.min(255, Math.max(0, Math.floor(random() * 256)));
  return { r: component(), g: component(), b: component() };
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

/** HEX 文字列の大文字・小文字を切り替える（# はそのまま）。 */
export function applyHexCase(hex: string, uppercase: boolean): string {
  return uppercase ? hex.toUpperCase() : hex.toLowerCase();
}

/** HEX を #rrggbb 形式（小文字）に正規化する。不正なら null。 */
export function normalizeHex(hex: string): string | null {
  const rgb = parseHex(hex);
  return rgb ? rgbToHex(rgb.r, rgb.g, rgb.b) : null;
}

function hueDegrees(rn: number, gn: number, bn: number, max: number, diff: number): number {
  if (diff === 0) return 0;
  let hue: number;
  if (max === rn) hue = 60 * ((gn - bn) / diff);
  else if (max === gn) hue = 60 * ((bn - rn) / diff + 2);
  else hue = 60 * ((rn - gn) / diff + 4);
  return hue < 0 ? hue + 360 : hue;
}

/**
 * RGB を「hsl(h, s%, l%)」形式にする（各値は整数へ四捨五入）。
 * 不正な成分があれば「—」。無彩色では色相・彩度を 0 とする。
 */
export function formatHsl(r: number | null, g: number | null, b: number | null): string {
  if (!isValidComponent(r) || !isValidComponent(g) || !isValidComponent(b)) return '—';
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const lightness = (max + min) / 2;
  const diff = max - min;
  const hue = hueDegrees(rn, gn, bn, max, diff);
  let saturation = 0;
  if (diff !== 0) {
    saturation = lightness > 0.5 ? diff / (2 - max - min) : diff / (max + min);
  }
  return `hsl(${Math.round(hue) % 360}, ${Math.round(saturation * 100)}%, ${Math.round(lightness * 100)}%)`;
}

/** RGB を「rgb(r, g, b)」形式にする。不正な成分があれば「—」。 */
export function formatRgb(r: number | null, g: number | null, b: number | null): string {
  if (!isValidComponent(r) || !isValidComponent(g) || !isValidComponent(b)) return '—';
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * 補色（色相を180度回した色）を返す。不正な成分があれば null。
 * 最大・最小成分の和から各成分を引くことで、明度・彩度を保ったまま色相だけ反転する。
 * 無彩色では自身が補色になる。
 */
export function complementaryRgb(
  r: number | null,
  g: number | null,
  b: number | null,
): RgbColor | null {
  if (!isValidComponent(r) || !isValidComponent(g) || !isValidComponent(b)) return null;
  const sum = Math.max(r, g, b) + Math.min(r, g, b);
  return { r: sum - r, g: sum - g, b: sum - b };
}

/**
 * 反転色（各成分を 255 から引いた色）を返す。不正な成分があれば null。
 * 補色（色相を180度回した色）とは異なり、明度も反転する。
 */
export function invertedRgb(r: number | null, g: number | null, b: number | null): RgbColor | null {
  if (!isValidComponent(r) || !isValidComponent(g) || !isValidComponent(b)) return null;
  return { r: 255 - r, g: 255 - g, b: 255 - b };
}

/**
 * RGB を「hsv(h, s%, v%)」形式にする（各値は整数へ四捨五入）。
 * 不正な成分があれば「—」。無彩色では色相・彩度を 0 とする。
 */
export function formatHsv(r: number | null, g: number | null, b: number | null): string {
  if (!isValidComponent(r) || !isValidComponent(g) || !isValidComponent(b)) return '—';
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const diff = max - min;
  const hue = hueDegrees(rn, gn, bn, max, diff);
  const saturation = max === 0 ? 0 : diff / max;
  return `hsv(${Math.round(hue) % 360}, ${Math.round(saturation * 100)}%, ${Math.round(max * 100)}%)`;
}

/** sRGB 成分（0〜255）を線形化する（WCAG 2.x の相対輝度定義）。 */
function linearize(component: number): number {
  const srgb = component / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

/**
 * WCAG 2.x の相対輝度 L = 0.2126R + 0.7152G + 0.0722B（R・G・B は線形化後）を
 * 小数第4位まで表示する。不正な成分があれば「—」。
 */
export function formatRelativeLuminance(
  r: number | null,
  g: number | null,
  b: number | null,
): string {
  if (!isValidComponent(r) || !isValidComponent(g) || !isValidComponent(b)) return '—';
  const luminance = 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
  return luminance.toFixed(4);
}

/**
 * RGB 成分値（0〜255）をバー表示用の百分率（小数第1位）にする。
 * 不正な成分があれば null。
 */
export function componentPercent(value: number | null): number | null {
  if (!isValidComponent(value)) return null;
  return Math.round((value / 255) * 1000) / 10;
}

export interface NamedColor {
  /** 日本語の色名 */
  ja: string;
  /** 英語の色名（CSS の名前付き色） */
  en: string;
  /** 代表色の HEX（#rrggbb、小文字） */
  hex: string;
}

/**
 * 色名辞書。CSS の名前付き色から日常的に使う 36 色を選び、
 * 日本語名・英語名・代表 HEX を内蔵する（外部依存を持たないため）。
 */
export const NAMED_COLORS: NamedColor[] = [
  { ja: '黒', en: 'black', hex: '#000000' },
  { ja: '白', en: 'white', hex: '#ffffff' },
  { ja: '赤', en: 'red', hex: '#ff0000' },
  { ja: '緑', en: 'green', hex: '#008000' },
  { ja: '青', en: 'blue', hex: '#0000ff' },
  { ja: '黄', en: 'yellow', hex: '#ffff00' },
  { ja: 'シアン', en: 'cyan', hex: '#00ffff' },
  { ja: 'マゼンタ', en: 'magenta', hex: '#ff00ff' },
  { ja: 'グレー', en: 'gray', hex: '#808080' },
  { ja: '銀', en: 'silver', hex: '#c0c0c0' },
  { ja: '栗色', en: 'maroon', hex: '#800000' },
  { ja: 'オリーブ', en: 'olive', hex: '#808000' },
  { ja: '紺', en: 'navy', hex: '#000080' },
  { ja: '紫', en: 'purple', hex: '#800080' },
  { ja: 'ティール', en: 'teal', hex: '#008080' },
  { ja: 'オレンジ', en: 'orange', hex: '#ffa500' },
  { ja: 'ピンク', en: 'pink', hex: '#ffc0cb' },
  { ja: '茶色', en: 'brown', hex: '#a52a2a' },
  { ja: '水色', en: 'skyblue', hex: '#87ceeb' },
  { ja: '黄緑', en: 'limegreen', hex: '#32cd32' },
  { ja: 'ベージュ', en: 'beige', hex: '#f5f5dc' },
  { ja: '金', en: 'gold', hex: '#ffd700' },
  { ja: 'インディゴ', en: 'indigo', hex: '#4b0082' },
  { ja: 'コーラル', en: 'coral', hex: '#ff7f50' },
  { ja: 'サーモン', en: 'salmon', hex: '#fa8072' },
  { ja: 'カーキ', en: 'khaki', hex: '#f0e68c' },
  { ja: 'ラベンダー', en: 'lavender', hex: '#e6e6fa' },
  { ja: 'ターコイズ', en: 'turquoise', hex: '#40e0d0' },
  { ja: 'アイボリー', en: 'ivory', hex: '#fffff0' },
  { ja: 'クリムゾン', en: 'crimson', hex: '#dc143c' },
  { ja: 'トマト', en: 'tomato', hex: '#ff6347' },
  { ja: 'ロイヤルブルー', en: 'royalblue', hex: '#4169e1' },
  { ja: 'フォレストグリーン', en: 'forestgreen', hex: '#228b22' },
  { ja: 'チョコレート', en: 'chocolate', hex: '#d2691e' },
  { ja: 'スレートグレー', en: 'slategray', hex: '#708090' },
  { ja: 'ホットピンク', en: 'hotpink', hex: '#ff69b4' },
];

/** sRGB 成分（0〜255）を線形化する（IEC 61966-2-1 の区分。WCAG 用の linearize とは閾値が異なる）。 */
function linearizeSrgb(component: number): number {
  const srgb = component / 255;
  return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

interface LabColor {
  l: number;
  a: number;
  b: number;
}

/** RGB を CIELAB（D65）へ変換する。 */
function rgbToLab(color: RgbColor): LabColor {
  const r = linearizeSrgb(color.r);
  const g = linearizeSrgb(color.g);
  const b = linearizeSrgb(color.b);
  // sRGB (D65) → XYZ、白色点 Xn=0.95047, Yn=1, Zn=1.08883 で正規化
  const x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047;
  const y = r * 0.2126 + g * 0.7152 + b * 0.0722;
  const z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(x);
  const fy = f(y);
  const fz = f(z);
  return { l: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) };
}

/**
 * 最も近い色名を返す。不正な成分があれば null。
 * 距離は CIELAB 空間のユークリッド距離（Delta E, CIE76）で測り、
 * 知覚に近い近似にする。同点の場合は辞書の先頭側を優先する。
 */
export function nearestColorName(
  r: number | null,
  g: number | null,
  b: number | null,
): NamedColor | null {
  if (!isValidComponent(r) || !isValidComponent(g) || !isValidComponent(b)) return null;
  const target = rgbToLab({ r, g, b });
  let best: NamedColor | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const named of NAMED_COLORS) {
    const rgb = parseHex(named.hex);
    if (!rgb) continue;
    const lab = rgbToLab(rgb);
    const distance = Math.hypot(target.l - lab.l, target.a - lab.a, target.b - lab.b);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = named;
    }
  }
  return best;
}

/** 近似色名を「青（blue #0000ff）」形式にする。不正な成分があれば「—」。 */
export function formatNearestColorName(
  r: number | null,
  g: number | null,
  b: number | null,
): string {
  const named = nearestColorName(r, g, b);
  return named ? `${named.ja}（${named.en} ${named.hex}）` : '—';
}

/**
 * RGB を「cmyk(c%, m%, y%, k%)」形式にする（各値は整数へ四捨五入）。
 * 不正な成分があれば「—」。黒では K を 100%、他を 0% としゼロ除算を避ける。
 */
export function formatCmyk(r: number | null, g: number | null, b: number | null): string {
  if (!isValidComponent(r) || !isValidComponent(g) || !isValidComponent(b)) return '—';
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  if (max === 0) return 'cmyk(0%, 0%, 0%, 100%)';
  const c = 1 - rn / max;
  const m = 1 - gn / max;
  const y = 1 - bn / max;
  const k = 1 - max;
  const percent = (value: number) => `${Math.round(value * 100)}%`;
  return `cmyk(${percent(c)}, ${percent(m)}, ${percent(y)}, ${percent(k)})`;
}

/**
 * RGB を短縮 HEX「#rgb」形式にする（小文字）。
 * 各成分が同じ桁の繰り返し（17の倍数）でない色は「短縮不可」、
 * 不正な成分があれば「—」。
 */
export function formatShortHex(r: number | null, g: number | null, b: number | null): string {
  if (!isValidComponent(r) || !isValidComponent(g) || !isValidComponent(b)) return '—';
  if (r % 17 !== 0 || g % 17 !== 0 || b % 17 !== 0) return '短縮不可';
  const digit = (value: number) => (value / 17).toString(16);
  return `#${digit(r)}${digit(g)}${digit(b)}`;
}
