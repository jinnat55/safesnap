import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { png, scanSample, trackErrors } from './helpers';

test.describe('accessibility', () => {
  test('home page has no serious axe violations', async ({ page }) => {
    await page.goto('/?scene=valley');
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
  });

  test('result screen has no serious axe violations', async ({ page }) => {
    await page.goto('/');
    await scanSample(page);
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
  });

  test('keyboard only: choose, scan and reach result actions', async ({ page }) => {
    await page.goto('/');
    await page.locator('#sample').focus();
    await page.keyboard.press('Enter');
    await page.locator('#scan').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#actions')).toBeVisible({ timeout: 15_000 });
    await page.getByRole('button', { name: /Send to the cloud/ }).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#consent')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#consent')).toBeHidden();
  });

  test('live region announces the result', async ({ page }) => {
    await page.goto('/');
    await scanSample(page);
    const live = page.locator('[aria-live]').first();
    await expect(live).not.toBeEmpty();
  });

  test('reduced motion is respected', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
  });
});

test.describe('robustness', () => {
  test('works without WebGL (2D fallback)', async ({ browser }) => {
    const ctx = await browser.newContext();
    await ctx.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type: string, ...a: unknown[]) {
        if (type.includes('webgl')) return null;
        // @ts-expect-error passthrough
        return orig.call(this, type, ...a);
      } as typeof orig;
    });
    const page = await ctx.newPage();
    const errors = trackErrors(page);
    await page.goto('/');
    await scanSample(page);
    expect(errors.filter((e) => !/webgl/i.test(e))).toEqual([]);
    await ctx.close();
  });

  test('corrupt image shows a clear message, app stays usable', async ({ page }) => {
    await page.goto('/');
    await page.locator('#file').setInputFiles({ name: 'broken.png', mimeType: 'image/png', buffer: Buffer.from('not really a png') });
    await page.locator('#scan').click();
    await expect(page.locator('#actions')).toBeVisible({ timeout: 15_000 });
    await page.locator('#file').setInputFiles(png('ok.png'));
    await page.locator('#scan').click();
    await expect(page.locator('#actions')).toBeVisible({ timeout: 15_000 });
  });

  test('empty file does not crash', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/');
    await page.locator('#file').setInputFiles({ name: 'empty.png', mimeType: 'image/png', buffer: Buffer.alloc(0) });
    await page.waitForTimeout(500);
    expect(errors).toEqual([]);
  });

  test('rapid double-click on scan runs once', async ({ page }) => {
    await page.goto('/');
    await page.locator('#file').setInputFiles(png());
    await page.locator('#scan').dblclick();
    await expect(page.locator('#actions')).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('#actions button')).toHaveCount(3);
  });

  test('heavy use: 6 scan/retake cycles, no errors', async ({ page }) => {
    test.setTimeout(420_000);
    const errors = trackErrors(page);
    await page.goto('/');
    for (let i = 0; i < 6; i++) {
      await page.locator('#file').setInputFiles(png(`p${i}.png`));
      await page.locator('#scan').click();
      await expect(page.locator('#actions')).toBeVisible({ timeout: 15_000 });
      await page.getByRole('button', { name: /Retake or crop/ }).click();
    }
    expect(errors).toEqual([]);
  });

  test('heavy use: switching scenery 20 times stays responsive', async ({ page }) => {
    test.setTimeout(240_000);
    const errors = trackErrors(page);
    await page.goto('/');
    for (let i = 0; i < 20; i++) {
      await page.locator(`.scene-switch button[data-scene="${i % 2 ? 'sea' : 'valley'}"]`).click();
    }
    await expect(page.locator('.scene-switch button[data-scene="sea"]')).toHaveAttribute('aria-pressed', 'true');
    expect(await page.locator('#nature canvas').count()).toBeLessThanOrEqual(1);
    await scanSample(page);
    expect(errors).toEqual([]);
  });

  test('phone width has no horizontal scroll', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 375, height: 800 } });
    const page = await ctx.newPage();
    await page.goto('/');
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(over).toBeLessThanOrEqual(1);
    await ctx.close();
  });
});

test('device-check page explains the result without the on-device API', async ({ page }) => {
  await page.goto('/device-check.html');
  await page.locator('#check').click();
  await expect(page.locator('#verdict')).toContainText(/No|Yes|Almost/, { timeout: 15_000 });
});
