import {
  Box,
  Button,
  Card,
  Container,
  Group,
  MantineProvider,
  NumberInput,
  Progress,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useEffect, useState } from 'react';
import { ResultCard } from './components/ResultCard';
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
  normalizeHex,
  parseHex,
  randomRgb,
  rgbToHex,
} from './domain/logic';
import { loadInputs, saveInputs } from './domain/storage';
import { DEFAULT_INPUTS, EMPTY_INPUTS, type CalcInputs } from './domain/types';

function toNumber(value: number | string): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export default function App() {
  const [inputs, setInputs] = useState<CalcInputs>(() => loadInputs());
  const [copied, setCopied] = useState<string | null>(null);
  const [hexUppercase, setHexUppercase] = useState(false);

  useEffect(() => {
    saveInputs(inputs);
  }, [inputs]);

  function updateHex(hex: string) {
    const rgb = parseHex(hex);
    setInputs((prev) => (rgb ? { hex, ...rgb } : { ...prev, hex }));
  }

  function updateComponent(key: 'r' | 'g' | 'b') {
    return (value: number | string) => {
      setInputs((prev) => {
        const next = { ...prev, [key]: toNumber(value) };
        const hex = rgbToHex(next.r, next.g, next.b);
        return hex ? { ...next, hex: applyHexCase(hex, hexUppercase) } : next;
      });
    };
  }

  async function copy(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
    } catch {
      setCopied(null);
    }
  }

  const normalizedHex = normalizeHex(inputs.hex);
  const displayHex = normalizedHex ? applyHexCase(normalizedHex, hexUppercase) : null;
  const rgbText = formatRgb(inputs.r, inputs.g, inputs.b);
  const shortHex = formatShortHex(inputs.r, inputs.g, inputs.b);
  const displayShortHex = shortHex.startsWith('#')
    ? applyHexCase(shortHex, hexUppercase)
    : shortHex;
  const previewColor = normalizedHex ?? '#000000';
  const complementary = complementaryRgb(inputs.r, inputs.g, inputs.b);
  const complementaryHex = complementary
    ? rgbToHex(complementary.r, complementary.g, complementary.b)
    : null;
  const displayComplementaryHex = complementaryHex
    ? applyHexCase(complementaryHex, hexUppercase)
    : null;
  const inverted = invertedRgb(inputs.r, inputs.g, inputs.b);
  const invertedHex = inverted ? rgbToHex(inverted.r, inverted.g, inverted.b) : null;
  const displayInvertedHex = invertedHex ? applyHexCase(invertedHex, hexUppercase) : null;
  const hexInvalid = inputs.hex.trim() !== '' && normalizedHex === null;
  const rgbInvalid = rgbText === '—';
  const rgbEmpty = inputs.r === null && inputs.g === null && inputs.b === null;

  return (
    <MantineProvider defaultColorScheme="auto">
      <Container size="sm" py="xl">
        <Stack gap="lg">
          <div>
            <Title order={1}>色コード変換ツール</Title>
            <Text c="dimmed">
              HEX（#rrggbb）と RGB を相互に変換します。入力はブラウザの localStorage
              に保存され、再訪時に復元されます。
            </Text>
          </div>

          <Card withBorder padding="lg">
            <Stack gap="md">
              <Title order={2} size="h4">
                HEX と RGB
              </Title>
              <TextInput
                label="HEX"
                aria-label="HEX"
                placeholder="#1971c2"
                value={inputs.hex}
                onChange={(event) => updateHex(event.currentTarget.value)}
                error={hexInvalid ? '#RGB または #RRGGBB 形式で入力してください' : undefined}
              />
              <Group grow>
                <NumberInput
                  label="R（0〜255）"
                  aria-label="R"
                  min={0}
                  max={255}
                  allowDecimal={false}
                  value={inputs.r ?? ''}
                  onChange={updateComponent('r')}
                />
                <NumberInput
                  label="G（0〜255）"
                  aria-label="G"
                  min={0}
                  max={255}
                  allowDecimal={false}
                  value={inputs.g ?? ''}
                  onChange={updateComponent('g')}
                />
                <NumberInput
                  label="B（0〜255）"
                  aria-label="B"
                  min={0}
                  max={255}
                  allowDecimal={false}
                  value={inputs.b ?? ''}
                  onChange={updateComponent('b')}
                />
              </Group>
              {rgbInvalid && !rgbEmpty && (
                <Text c="red" size="sm">
                  RGB は各成分 0〜255 の整数で入力してください
                </Text>
              )}
              <Stack gap={4} aria-label="RGB成分バー">
                {(
                  [
                    { label: 'R', value: inputs.r, color: 'red' },
                    { label: 'G', value: inputs.g, color: 'green' },
                    { label: 'B', value: inputs.b, color: 'blue' },
                  ] as const
                ).map(({ label, value, color }) => {
                  const percent = componentPercent(value);
                  return (
                    <Group key={label} gap="xs" wrap="nowrap">
                      <Text size="sm" w={16}>
                        {label}
                      </Text>
                      <Progress
                        value={percent ?? 0}
                        color={color}
                        aria-label={`${label}成分バー`}
                        style={{ flex: 1 }}
                      />
                      <Text size="sm" w={36} ta="right">
                        {percent === null ? '—' : value}
                      </Text>
                    </Group>
                  );
                })}
              </Stack>
              <Box
                aria-label="色プレビュー"
                style={{
                  backgroundColor: previewColor,
                  height: 80,
                  borderRadius: 8,
                  border: '1px solid var(--mantine-color-default-border)',
                }}
              />
              <Box
                aria-label="補色プレビュー"
                style={{
                  backgroundColor: complementaryHex ?? 'transparent',
                  height: 40,
                  borderRadius: 8,
                  border: '1px solid var(--mantine-color-default-border)',
                }}
              />
              <Box
                aria-label="反転色プレビュー"
                style={{
                  backgroundColor: invertedHex ?? 'transparent',
                  height: 40,
                  borderRadius: 8,
                  border: '1px solid var(--mantine-color-default-border)',
                }}
              />
              <ResultCard
                label="変換結果"
                rows={[
                  { label: 'HEX', value: displayHex ?? '—', emphasized: true },
                  { label: 'RGB', value: rgbText, emphasized: true },
                  { label: '短縮HEX', value: displayShortHex },
                  { label: 'HSL', value: formatHsl(inputs.r, inputs.g, inputs.b) },
                  { label: 'HSV', value: formatHsv(inputs.r, inputs.g, inputs.b) },
                  { label: 'CMYK', value: formatCmyk(inputs.r, inputs.g, inputs.b) },
                  {
                    label: '相対輝度',
                    value: formatRelativeLuminance(inputs.r, inputs.g, inputs.b),
                  },
                  {
                    label: '色名（近似）',
                    value: formatNearestColorName(inputs.r, inputs.g, inputs.b),
                  },
                  {
                    label: '補色',
                    value: displayComplementaryHex
                      ? `${displayComplementaryHex} / ${formatRgb(complementary?.r ?? null, complementary?.g ?? null, complementary?.b ?? null)}`
                      : '—',
                  },
                  {
                    label: '反転色',
                    value: displayInvertedHex
                      ? `${displayInvertedHex} / ${formatRgb(inverted?.r ?? null, inverted?.g ?? null, inverted?.b ?? null)}`
                      : '—',
                  },
                ]}
              />
              <Group>
                <Button
                  variant="default"
                  disabled={displayHex === null}
                  onClick={() => displayHex && copy('HEX', displayHex)}
                >
                  HEXをコピー
                </Button>
                <Button
                  variant="default"
                  disabled={rgbInvalid}
                  onClick={() => copy('RGB', rgbText)}
                >
                  RGBをコピー
                </Button>
                <Button
                  variant="default"
                  onClick={() => {
                    const next = !hexUppercase;
                    setHexUppercase(next);
                    setInputs((prev) => {
                      const norm = normalizeHex(prev.hex);
                      return norm ? { ...prev, hex: applyHexCase(norm, next) } : prev;
                    });
                  }}
                >
                  {hexUppercase ? 'HEXを小文字で表示' : 'HEXを大文字で表示'}
                </Button>
                {copied && (
                  <Text size="sm" aria-live="polite">
                    {copied}をコピーしました
                  </Text>
                )}
              </Group>
            </Stack>
          </Card>

          <Group>
            <Button
              variant="default"
              onClick={() => {
                const rgb = randomRgb();
                setInputs({
                  hex: applyHexCase(rgbToHex(rgb.r, rgb.g, rgb.b)!, hexUppercase),
                  ...rgb,
                });
                setCopied(null);
              }}
            >
              ランダムカラー
            </Button>
            <Button
              variant="default"
              onClick={() => {
                setInputs({ ...EMPTY_INPUTS });
                setCopied(null);
              }}
            >
              入力をクリア
            </Button>
            <Button
              variant="default"
              onClick={() => {
                setInputs({ ...DEFAULT_INPUTS });
                setCopied(null);
              }}
            >
              初期値に戻す
            </Button>
          </Group>
        </Stack>
      </Container>
    </MantineProvider>
  );
}
