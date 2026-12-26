/** 変換入力。HEX文字列と RGB 各成分（0〜255）。null は未入力。 */
export interface CalcInputs {
  hex: string;
  r: number | null;
  g: number | null;
  b: number | null;
}

export const EMPTY_INPUTS: CalcInputs = {
  hex: '',
  r: null,
  g: null,
  b: null,
};

export const DEFAULT_INPUTS: CalcInputs = {
  hex: '#1971c2',
  r: 25,
  g: 113,
  b: 194,
};
