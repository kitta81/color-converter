import { describe, expect, it } from 'vitest';
import {
  applyHexCase,
  complementaryRgb,
  componentPercent,
  formatCmyk,
  formatHsl,
  formatNearestColorName,
  formatHsv,
  formatRelativeLuminance,
  formatRgb,
  formatShortHex,
  invertedRgb,
  isValidComponent,
  NAMED_COLORS,
  nearestColorName,
  normalizeHex,
  parseHex,
  randomRgb,
  rgbToHex,
} from './logic';

describe('parseHex', () => {
  it('#RRGGBB を RGB に変換する', () => {
    expect(parseHex('#1971c2')).toEqual({ r: 25, g: 113, b: 194 });
    expect(parseHex('#000000')).toEqual({ r: 0, g: 0, b: 0 });
    expect(parseHex('#ffffff')).toEqual({ r: 255, g: 255, b: 255 });
  });

  it('#RGB の短縮形を展開する', () => {
    expect(parseHex('#f00')).toEqual({ r: 255, g: 0, b: 0 });
    expect(parseHex('#0aB')).toEqual({ r: 0, g: 170, b: 187 });
  });

  it('# 省略・大文字・前後空白を許容する', () => {
    expect(parseHex('1971C2')).toEqual({ r: 25, g: 113, b: 194 });
    expect(parseHex('  #1971c2  ')).toEqual({ r: 25, g: 113, b: 194 });
  });

  it('不正な形式は null', () => {
    expect(parseHex('')).toBeNull();
    expect(parseHex('#12')).toBeNull();
    expect(parseHex('#1234')).toBeNull();
    expect(parseHex('#12345')).toBeNull();
    expect(parseHex('#1234567')).toBeNull();
    expect(parseHex('#gggggg')).toBeNull();
    expect(parseHex('red')).toBeNull();
  });
});

describe('rgbToHex / normalizeHex', () => {
  it('RGB を #rrggbb に変換する（0埋め・小文字）', () => {
    expect(rgbToHex(25, 113, 194)).toBe('#1971c2');
    expect(rgbToHex(0, 0, 0)).toBe('#000000');
    expect(rgbToHex(255, 255, 255)).toBe('#ffffff');
    expect(rgbToHex(1, 2, 3)).toBe('#010203');
  });

  it('範囲外・未入力・小数は null', () => {
    expect(rgbToHex(256, 0, 0)).toBeNull();
    expect(rgbToHex(-1, 0, 0)).toBeNull();
    expect(rgbToHex(null, 0, 0)).toBeNull();
    expect(rgbToHex(1.5, 0, 0)).toBeNull();
  });

  it('HEX を正規化する', () => {
    expect(normalizeHex('#F00')).toBe('#ff0000');
    expect(normalizeHex('1971C2')).toBe('#1971c2');
    expect(normalizeHex('xyz')).toBeNull();
  });
});

describe('isValidComponent / formatRgb', () => {
  it('0〜255 の整数だけ有効', () => {
    expect(isValidComponent(0)).toBe(true);
    expect(isValidComponent(255)).toBe(true);
    expect(isValidComponent(256)).toBe(false);
    expect(isValidComponent(-1)).toBe(false);
    expect(isValidComponent(1.5)).toBe(false);
    expect(isValidComponent(null)).toBe(false);
    expect(isValidComponent(Number.NaN)).toBe(false);
  });

  it('rgb() 形式に整える。不正なら —', () => {
    expect(formatRgb(25, 113, 194)).toBe('rgb(25, 113, 194)');
    expect(formatRgb(256, 0, 0)).toBe('—');
    expect(formatRgb(null, 0, 0)).toBe('—');
  });
});

describe('formatHsl', () => {
  it('RGB を hsl(h, s%, l%) 形式に変換する（整数へ四捨五入）', () => {
    expect(formatHsl(25, 113, 194)).toBe('hsl(209, 77%, 43%)');
    expect(formatHsl(255, 0, 0)).toBe('hsl(0, 100%, 50%)');
    expect(formatHsl(0, 255, 0)).toBe('hsl(120, 100%, 50%)');
    expect(formatHsl(0, 0, 255)).toBe('hsl(240, 100%, 50%)');
    expect(formatHsl(255, 0, 255)).toBe('hsl(300, 100%, 50%)');
  });

  it('無彩色は色相・彩度が 0 になる', () => {
    expect(formatHsl(0, 0, 0)).toBe('hsl(0, 0%, 0%)');
    expect(formatHsl(255, 255, 255)).toBe('hsl(0, 0%, 100%)');
    expect(formatHsl(128, 128, 128)).toBe('hsl(0, 0%, 50%)');
  });

  it('不正な成分は —', () => {
    expect(formatHsl(256, 0, 0)).toBe('—');
    expect(formatHsl(null, 0, 0)).toBe('—');
    expect(formatHsl(1.5, 0, 0)).toBe('—');
  });
});

describe('randomRgb', () => {
  it('乱数源から各成分 0〜255 の色を生成する', () => {
    const values = [0.999, 0, 0.5];
    expect(randomRgb(() => values.shift() ?? 0)).toEqual({ r: 255, g: 0, b: 128 });
  });

  it('乱数が 0 なら黒、1 でも成分は 255 を超えない', () => {
    expect(randomRgb(() => 0)).toEqual({ r: 0, g: 0, b: 0 });
    expect(randomRgb(() => 1)).toEqual({ r: 255, g: 255, b: 255 });
  });
});

describe('applyHexCase', () => {
  it('HEX の大文字・小文字を切り替える', () => {
    expect(applyHexCase('#1971c2', true)).toBe('#1971C2');
    expect(applyHexCase('#1971C2', false)).toBe('#1971c2');
    expect(applyHexCase('#abcdef', true)).toBe('#ABCDEF');
  });
});

describe('complementaryRgb', () => {
  it('色相を180度回した補色を返す', () => {
    expect(complementaryRgb(255, 0, 0)).toEqual({ r: 0, g: 255, b: 255 });
    expect(complementaryRgb(25, 113, 194)).toEqual({ r: 194, g: 106, b: 25 });
  });
  it('無彩色の補色は自身', () => {
    expect(complementaryRgb(128, 128, 128)).toEqual({ r: 128, g: 128, b: 128 });
    expect(complementaryRgb(0, 0, 0)).toEqual({ r: 0, g: 0, b: 0 });
  });
  it('不正な成分は null', () => {
    expect(complementaryRgb(null, 0, 0)).toBeNull();
    expect(complementaryRgb(256, 0, 0)).toBeNull();
  });
});

describe('invertedRgb', () => {
  it('各成分を255から引いた反転色を返す', () => {
    expect(invertedRgb(25, 113, 194)).toEqual({ r: 230, g: 142, b: 61 });
    expect(invertedRgb(0, 255, 128)).toEqual({ r: 255, g: 0, b: 127 });
  });
  it('不正な成分は null', () => {
    expect(invertedRgb(null, 0, 0)).toBeNull();
    expect(invertedRgb(256, 0, 0)).toBeNull();
    expect(invertedRgb(1.5, 0, 0)).toBeNull();
  });
});

describe('formatHsv', () => {
  it('RGB を hsv() 形式に変換する', () => {
    expect(formatHsv(255, 0, 0)).toBe('hsv(0, 100%, 100%)');
    expect(formatHsv(0, 255, 0)).toBe('hsv(120, 100%, 100%)');
    expect(formatHsv(25, 113, 194)).toBe('hsv(209, 87%, 76%)');
  });
  it('無彩色は色相・彩度0', () => {
    expect(formatHsv(128, 128, 128)).toBe('hsv(0, 0%, 50%)');
    expect(formatHsv(0, 0, 0)).toBe('hsv(0, 0%, 0%)');
    expect(formatHsv(255, 255, 255)).toBe('hsv(0, 0%, 100%)');
  });
  it('不正な成分は —', () => {
    expect(formatHsv(null, 0, 0)).toBe('—');
    expect(formatHsv(256, 0, 0)).toBe('—');
  });
});

describe('formatRelativeLuminance', () => {
  it('WCAG の相対輝度を小数第4位まで表示する', () => {
    expect(formatRelativeLuminance(0, 0, 0)).toBe('0.0000');
    expect(formatRelativeLuminance(255, 255, 255)).toBe('1.0000');
    expect(formatRelativeLuminance(255, 0, 0)).toBe('0.2126');
    expect(formatRelativeLuminance(0, 255, 0)).toBe('0.7152');
    expect(formatRelativeLuminance(0, 0, 255)).toBe('0.0722');
    expect(formatRelativeLuminance(25, 113, 194)).toBe('0.1591');
    expect(formatRelativeLuminance(128, 128, 128)).toBe('0.2159');
  });
  it('不正な成分は —', () => {
    expect(formatRelativeLuminance(null, 0, 0)).toBe('—');
    expect(formatRelativeLuminance(256, 0, 0)).toBe('—');
    expect(formatRelativeLuminance(1.5, 0, 0)).toBe('—');
  });
});

describe('componentPercent', () => {
  it('成分値（0〜255）を百分率（小数第1位）にする', () => {
    expect(componentPercent(0)).toBe(0);
    expect(componentPercent(255)).toBe(100);
    expect(componentPercent(25)).toBe(9.8);
    expect(componentPercent(113)).toBe(44.3);
    expect(componentPercent(194)).toBe(76.1);
    expect(componentPercent(128)).toBe(50.2);
  });
  it('不正な成分は null', () => {
    expect(componentPercent(null)).toBeNull();
    expect(componentPercent(256)).toBeNull();
    expect(componentPercent(-1)).toBeNull();
    expect(componentPercent(1.5)).toBeNull();
  });
});

describe('nearestColorName / formatNearestColorName', () => {
  it('辞書の代表色と完全一致すればその色名を返す', () => {
    expect(nearestColorName(255, 0, 0)).toEqual({ ja: '赤', en: 'red', hex: '#ff0000' });
    expect(nearestColorName(0, 0, 255)?.ja).toBe('青');
    expect(nearestColorName(128, 128, 128)?.ja).toBe('グレー');
    expect(formatNearestColorName(255, 165, 0)).toBe('オレンジ（orange #ffa500）');
  });

  it('近い色は CIELAB 距離で最も近い色名に近似する', () => {
    expect(nearestColorName(250, 10, 10)?.ja).toBe('赤');
    expect(nearestColorName(10, 10, 240)?.ja).toBe('青');
    // 初期値 #1971c2 はロイヤルブルーが最も近い
    expect(formatNearestColorName(25, 113, 194)).toBe('ロイヤルブルー（royalblue #4169e1）');
  });

  it('辞書の全色が自身を最近傍として返す（重複・到達不能な色がない）', () => {
    for (const named of NAMED_COLORS) {
      const rgb = parseHex(named.hex);
      expect(rgb).not.toBeNull();
      expect(nearestColorName(rgb?.r ?? null, rgb?.g ?? null, rgb?.b ?? null)?.en).toBe(named.en);
    }
  });

  it('不正な成分は null / —', () => {
    expect(nearestColorName(null, 0, 0)).toBeNull();
    expect(nearestColorName(256, 0, 0)).toBeNull();
    expect(formatNearestColorName(1.5, 0, 0)).toBe('—');
  });
});

describe('formatCmyk', () => {
  it('RGB を cmyk(c%, m%, y%, k%) 形式に変換する（整数へ四捨五入）', () => {
    expect(formatCmyk(255, 0, 0)).toBe('cmyk(0%, 100%, 100%, 0%)');
    expect(formatCmyk(25, 113, 194)).toBe('cmyk(87%, 42%, 0%, 24%)');
    expect(formatCmyk(255, 255, 255)).toBe('cmyk(0%, 0%, 0%, 0%)');
  });

  it('黒は K 100% で他は 0% になる（ゼロ除算しない）', () => {
    expect(formatCmyk(0, 0, 0)).toBe('cmyk(0%, 0%, 0%, 100%)');
  });

  it('不正な成分は —', () => {
    expect(formatCmyk(256, 0, 0)).toBe('—');
    expect(formatCmyk(null, 0, 0)).toBe('—');
    expect(formatCmyk(1.5, 0, 0)).toBe('—');
  });
});

describe('formatShortHex', () => {
  it('各成分が同じ桁の繰り返しなら #rgb に短縮する', () => {
    expect(formatShortHex(255, 0, 0)).toBe('#f00');
    expect(formatShortHex(0, 170, 187)).toBe('#0ab');
    expect(formatShortHex(255, 255, 255)).toBe('#fff');
    expect(formatShortHex(0, 0, 0)).toBe('#000');
  });

  it('短縮できない色は「短縮不可」', () => {
    expect(formatShortHex(25, 113, 194)).toBe('短縮不可');
    expect(formatShortHex(255, 0, 1)).toBe('短縮不可');
  });

  it('不正な成分は —', () => {
    expect(formatShortHex(256, 0, 0)).toBe('—');
    expect(formatShortHex(null, 0, 0)).toBe('—');
  });
});
