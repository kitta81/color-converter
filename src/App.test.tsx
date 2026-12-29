import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { INPUTS_KEY } from './domain/storage';

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('初期値（#1971c2）で HEX と RGB を表示する', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: '色コード変換ツール' })).toBeInTheDocument();
    const result = screen.getByLabelText('変換結果');
    expect(result).toHaveTextContent('#1971c2');
    expect(result).toHaveTextContent('rgb(25, 113, 194)');
    expect(result).toHaveTextContent('hsl(209, 77%, 43%)');
    expect(result).toHaveTextContent('HSV');
    expect(result).toHaveTextContent('hsv(209, 87%, 76%)');
    expect(result).toHaveTextContent('CMYK');
    expect(result).toHaveTextContent('cmyk(87%, 42%, 0%, 24%)');
    expect(result).toHaveTextContent('短縮HEX');
    expect(result).toHaveTextContent('短縮不可');
    expect(result).toHaveTextContent('補色');
    expect(result).toHaveTextContent('相対輝度');
    expect(result).toHaveTextContent('色名（近似）');
    expect(result).toHaveTextContent('ロイヤルブルー（royalblue #4169e1）');
    expect(result).toHaveTextContent('0.1591');
    expect(result).toHaveTextContent('#c26a19');
    expect(result).toHaveTextContent('反転色');
    expect(result).toHaveTextContent('#e68e3d / rgb(230, 142, 61)');
    expect(screen.getByLabelText('反転色プレビュー')).toBeInTheDocument();
    expect(screen.getByLabelText('補色プレビュー')).toBeInTheDocument();
    expect(screen.getByLabelText('色プレビュー')).toBeInTheDocument();
  });

  it('HEX を変えると RGB が更新され、入力が保存される', async () => {
    const user = userEvent.setup();
    render(<App />);
    const hex = screen.getByLabelText('HEX');
    await user.clear(hex);
    await user.type(hex, '#ff0000');
    expect(screen.getByLabelText('変換結果')).toHaveTextContent('rgb(255, 0, 0)');
    expect(screen.getByLabelText('R')).toHaveValue('255');
    const saved = JSON.parse(localStorage.getItem(INPUTS_KEY) ?? '{}') as {
      inputs: { hex: string; r: number };
    };
    expect(saved.inputs.hex).toBe('#ff0000');
    expect(saved.inputs.r).toBe(255);
  });

  it('短縮形 HEX も変換できる', async () => {
    const user = userEvent.setup();
    render(<App />);
    const hex = screen.getByLabelText('HEX');
    await user.clear(hex);
    await user.type(hex, '#0f0');
    expect(screen.getByLabelText('変換結果')).toHaveTextContent('#00ff00');
    expect(screen.getByLabelText('変換結果')).toHaveTextContent('#0f0');
    await user.click(screen.getByRole('button', { name: 'HEXを大文字で表示' }));
    expect(screen.getByLabelText('変換結果')).toHaveTextContent('#0F0');
    expect(screen.getByLabelText('変換結果')).toHaveTextContent('rgb(0, 255, 0)');
  });

  it('RGB を変えると HEX が更新される', async () => {
    const user = userEvent.setup();
    render(<App />);
    const r = screen.getByLabelText('R');
    await user.clear(r);
    await user.type(r, '0');
    expect(screen.getByLabelText('変換結果')).toHaveTextContent('#0071c2');
    expect(screen.getByLabelText('HEX')).toHaveValue('#0071c2');
  });

  it('不正な HEX ではエラーが表示され、結果は — になる', async () => {
    const user = userEvent.setup();
    render(<App />);
    const hex = screen.getByLabelText('HEX');
    await user.clear(hex);
    await user.type(hex, '#xyz');
    expect(screen.getByText('#RGB または #RRGGBB 形式で入力してください')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'HEXをコピー' })).toBeDisabled();
  });

  it('保存済みの入力を復元する', () => {
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({ version: 1, inputs: { hex: '#00ff00', r: 0, g: 255, b: 0 } }),
    );
    render(<App />);
    expect(screen.getByLabelText('HEX')).toHaveValue('#00ff00');
    expect(screen.getByLabelText('変換結果')).toHaveTextContent('rgb(0, 255, 0)');
  });

  it('HEXをコピーできる', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'HEXをコピー' }));
    expect(writeText).toHaveBeenCalledWith('#1971c2');
    expect(await screen.findByText('HEXをコピーしました')).toBeInTheDocument();
  });

  it('ランダムカラーボタンで生成色が HEX と RGB に反映される', async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(Math, 'random').mockReturnValue(0.5);
    try {
      render(<App />);
      await user.click(screen.getByRole('button', { name: 'ランダムカラー' }));
      expect(screen.getByLabelText('HEX')).toHaveValue('#808080');
      expect(screen.getByLabelText('変換結果')).toHaveTextContent('rgb(128, 128, 128)');
    } finally {
      spy.mockRestore();
    }
  });

  it('入力をクリアボタンで HEX と RGB が空になり、結果は — になる', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: '入力をクリア' }));
    expect(screen.getByLabelText('HEX')).toHaveValue('');
    expect(screen.getByLabelText('R')).toHaveValue('');
    expect(screen.getByLabelText('G')).toHaveValue('');
    expect(screen.getByLabelText('B')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'HEXをコピー' })).toBeDisabled();
    expect(
      screen.queryByText('RGB は各成分 0〜255 の整数で入力してください'),
    ).not.toBeInTheDocument();
    const saved = JSON.parse(localStorage.getItem(INPUTS_KEY) ?? '{}') as {
      inputs: { hex: string; r: number | null; g: number | null; b: number | null };
    };
    expect(saved.inputs).toEqual({ hex: '', r: null, g: null, b: null });
  });

  it('HEXの大文字・小文字を切り替えでき、コピーとRGB編集にも適用される', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'HEXを大文字で表示' }));
    expect(screen.getByLabelText('変換結果')).toHaveTextContent('#1971C2');
    expect(screen.getByLabelText('HEX')).toHaveValue('#1971C2');
    await user.click(screen.getByRole('button', { name: 'HEXをコピー' }));
    expect(writeText).toHaveBeenCalledWith('#1971C2');
    const r = screen.getByLabelText('R');
    await user.clear(r);
    await user.type(r, '0');
    expect(screen.getByLabelText('HEX')).toHaveValue('#0071C2');
    await user.click(screen.getByRole('button', { name: 'HEXを小文字で表示' }));
    expect(screen.getByLabelText('変換結果')).toHaveTextContent('#0071c2');
    expect(screen.getByLabelText('HEX')).toHaveValue('#0071c2');
  });

  it('初期値に戻すボタンで入力が初期値に戻る', async () => {
    const user = userEvent.setup();
    render(<App />);
    const hex = screen.getByLabelText('HEX');
    await user.clear(hex);
    await user.type(hex, '#ff0000');
    await user.click(screen.getByRole('button', { name: '初期値に戻す' }));
    expect(screen.getByLabelText('HEX')).toHaveValue('#1971c2');
    expect(screen.getByLabelText('R')).toHaveValue('25');
  });
});

describe('RGB成分バー', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('初期値の各成分に対応する長さのバーを表示する', () => {
    render(<App />);
    expect(screen.getByRole('progressbar', { name: 'R成分バー' })).toHaveAttribute(
      'aria-valuenow',
      '9.8',
    );
    expect(screen.getByRole('progressbar', { name: 'G成分バー' })).toHaveAttribute(
      'aria-valuenow',
      '44.3',
    );
    expect(screen.getByRole('progressbar', { name: 'B成分バー' })).toHaveAttribute(
      'aria-valuenow',
      '76.1',
    );
    const bars = screen.getByLabelText('RGB成分バー');
    expect(bars).toHaveTextContent('25');
    expect(bars).toHaveTextContent('113');
    expect(bars).toHaveTextContent('194');
  });

  it('入力をクリアするとバーは空になり値は — になる', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: '入力をクリア' }));
    for (const name of ['R成分バー', 'G成分バー', 'B成分バー']) {
      expect(screen.getByRole('progressbar', { name })).toHaveAttribute('aria-valuenow', '0');
    }
    expect(screen.getByLabelText('RGB成分バー')).toHaveTextContent('—');
  });
});
