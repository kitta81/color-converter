import { expect, test } from '@playwright/test';

test('タイトルと初期変換結果が表示される', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: '色コード変換ツール' })).toBeVisible();
  await expect(page.getByLabel('変換結果')).toContainText('#1971c2');
  await expect(page.getByLabel('変換結果')).toContainText('rgb(25, 113, 194)');
});

test('HEXを変えると即変換され、再読み込みしても入力が残る', async ({ page }) => {
  await page.goto('./');
  await page.getByLabel('HEX', { exact: true }).fill('#ff0000');
  await expect(page.getByLabel('変換結果')).toContainText('rgb(255, 0, 0)');

  await page.reload();
  await expect(page.getByLabel('HEX', { exact: true })).toHaveValue('#ff0000');
});
