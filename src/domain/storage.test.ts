import { beforeEach, describe, expect, it } from 'vitest';
import { INPUTS_KEY, SCHEMA_VERSION, loadInputs, saveInputs } from './storage';
import { DEFAULT_INPUTS } from './types';

describe('storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('保存キーは color-converter-inputs', () => {
    expect(INPUTS_KEY).toBe('color-converter-inputs');
  });

  it('未保存なら初期値を返す', () => {
    expect(loadInputs()).toEqual(DEFAULT_INPUTS);
  });

  it('保存した入力を読み戻せる', () => {
    const inputs = { hex: '#ff0000', r: 255, g: 0, b: null };
    saveInputs(inputs);
    expect(loadInputs()).toEqual(inputs);
    expect(JSON.parse(localStorage.getItem(INPUTS_KEY) ?? '{}')).toEqual({
      version: SCHEMA_VERSION,
      inputs,
    });
  });

  it('壊れたJSON・未知のバージョンは初期値として扱う', () => {
    localStorage.setItem(INPUTS_KEY, '{broken');
    expect(loadInputs()).toEqual(DEFAULT_INPUTS);
    localStorage.setItem(INPUTS_KEY, JSON.stringify({ version: SCHEMA_VERSION + 1, inputs: {} }));
    expect(loadInputs()).toEqual(DEFAULT_INPUTS);
  });

  it('型の違う項目は初期値・null として読む', () => {
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({ version: SCHEMA_VERSION, inputs: { hex: 123, r: '255', g: 10, b: 20 } }),
    );
    const loaded = loadInputs();
    expect(loaded.hex).toBe(DEFAULT_INPUTS.hex);
    expect(loaded.r).toBeNull();
    expect(loaded.g).toBe(10);
    expect(loaded.b).toBe(20);
  });

  it('inputs がオブジェクトでない保存データは初期値として扱う', () => {
    localStorage.setItem(INPUTS_KEY, JSON.stringify({ version: SCHEMA_VERSION, inputs: 'x' }));
    expect(loadInputs()).toEqual(DEFAULT_INPUTS);
  });
});
