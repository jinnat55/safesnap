import { expect, type Page } from '@playwright/test';

export const png = (name = 'photo.png') => ({
  name,
  mimeType: 'image/png',
  // 1x1 transparent PNG
  buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64'),
});

/** Records every request that is not to this origin. */
export function trackExternal(page: Page): string[] {
  const hits: string[] = [];
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (!['127.0.0.1', 'localhost'].includes(u.hostname) && u.protocol.startsWith('http')) hits.push(r.url());
  });
  return hits;
}

export function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  return errors;
}

export async function scanSample(page: Page) {
  await page.locator('#sample').click();
  await page.locator('#scan').click();
  await expect(page.locator('#actions')).toBeVisible({ timeout: 15_000 });
}
