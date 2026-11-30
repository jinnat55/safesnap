import { expect, test } from '@playwright/test';
import { png, scanSample, trackErrors, trackExternal } from './helpers';

test('page loads with no errors and nothing sent anywhere', async ({ page }) => {
  const errors = trackErrors(page);
  const external = trackExternal(page);
  await page.goto('/');
  await expect(page.locator('h1')).toBeVisible();
  await page.waitForTimeout(1500);
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
});

test('sample photo: scan shows result, engine badge and categories only', async ({ page }) => {
  await page.goto('/');
  await scanSample(page);
  await expect(page.locator('#engine-text')).toContainText('Development mock');
  await expect(page.locator('#result-title')).not.toBeEmpty();
  await expect(page.locator('#result-body')).not.toContainText(/\d{4}/);
  await expect(page.locator('#actions button')).toHaveCount(3);
});

test('retake clears the photo and returns to choosing', async ({ page }) => {
  await page.goto('/');
  await scanSample(page);
  await page.getByRole('button', { name: /Retake or crop/ }).click();
  await expect(page.locator('#choose')).toBeVisible();
  await expect(page.locator('#actions')).toBeHidden();
});

test('cloud consent: cancel keeps the photo local, accept proceeds', async ({ page }) => {
  await page.goto('/');
  await scanSample(page);
  await page.getByRole('button', { name: /Send to the cloud/ }).click();
  await expect(page.locator('#consent')).toBeVisible();
  await page.locator('#consent-cancel').click();
  await expect(page.locator('#consent')).toBeHidden();
  await expect(page.locator('#description')).toBeHidden();
  await page.getByRole('button', { name: /Send to the cloud/ }).click();
  await page.locator('#consent-ok').click();
  await expect(page.locator('#description')).toContainText('cloud', { timeout: 15_000 });
});

test('no on-device model: says so, never falls back silently', async ({ page }) => {
  await page.goto('/');
  await page.locator('#file').setInputFiles(png('nonano.png'));
  await page.locator('#scan').click();
  await expect(page.locator('#engine-text')).toContainText('not available', { timeout: 15_000 });
  await expect(page.locator('#result-body')).toContainText('will not quietly use the cloud');
  await expect(page.getByRole('button', { name: /Check in the cloud/ })).toBeVisible();
});

test('document filename gives a document finding; blurry gives a retake hint', async ({ page }) => {
  await page.goto('/');
  await page.locator('#file').setInputFiles(png('doc.png'));
  await page.locator('#scan').click();
  await expect(page.locator('#actions')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('#result-body')).toContainText(/document/i);
  await page.getByRole('button', { name: /Retake or crop/ }).click();
  await page.locator('#file').setInputFiles(png('blur.png'));
  await page.locator('#scan').click();
  await expect(page.locator('#actions')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('#result-body')).toContainText(/blur|small|clear/i);
});

test('choosing a new photo during a scan never shows the old result', async ({ page }) => {
  await page.goto('/');
  await page.locator('#file').setInputFiles(png('letter.png'));
  await page.locator('#scan').click();
  await page.locator('#file').setInputFiles(png('clean.png'));
  await page.waitForTimeout(2000);
  await expect(page.locator('#result-body')).not.toContainText(/document/i);
  await page.locator('#scan').click();
  await expect(page.locator('#actions')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('#result-body')).not.toContainText(/document/i);
});

test('wrong file type is ignored when dropped or pasted', async ({ page }) => {
  await page.goto('/');
  await page.locator('#file').setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
  await expect(page.locator('#scan')).toBeHidden();
});

test('a stuck on-device scan can be cancelled and retried, and nothing is sent', async ({ page }) => {
  const external = trackExternal(page);
  await page.goto('/');
  await page.locator('#file').setInputFiles(png('stuck.png'));
  await page.locator('#scan').click();
  await expect(page.getByRole('button', { name: 'Cancel check' })).toBeVisible();
  await page.getByRole('button', { name: 'Cancel check' }).click();
  await expect(page.locator('#result-title')).toHaveText('Check stopped');
  await expect(page.locator('#scan')).toBeEnabled();
  // a new photo scans normally afterwards
  await page.locator('#file').setInputFiles(png('clean.png'));
  await page.locator('#scan').click();
  await expect(page.locator('#actions')).toBeVisible({ timeout: 15_000 });
  expect(external).toEqual([]);
});

test('a scan with no progress is stopped by the timeout', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await page.locator('#file').setInputFiles(png('stuck.png'));
  await page.locator('#scan').click();
  await expect(page.getByRole('button', { name: 'Cancel check' })).toBeVisible();
  await page.clock.fastForward(125_000);
  await expect(page.locator('#result-title')).toHaveText('Check stopped');
  await expect(page.locator('#result-body')).toContainText('no progress for 2 minutes');
});
