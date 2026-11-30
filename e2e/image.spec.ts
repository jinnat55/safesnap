import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { png } from './helpers';

// Runs the real prepareImage() in the browser. The mock scanner skips it, which once hid an SVG decoding bug.
test.describe('prepareImage in a real browser', () => {
  let bundle = '';
  test.beforeAll(() => {
    execFileSync('npx', ['esbuild', 'src/image.ts', '--bundle', '--format=iife', '--global-name=IMG', '--outfile=test-results/img.js', '--log-level=error']);
    bundle = readFileSync('test-results/img.js', 'utf8');
  });

  test('the bundled sample SVG is converted to PNG', async ({ page }) => {
    await page.goto('about:blank');
    await page.addScriptTag({ content: bundle });
    const svg = readFileSync('public/samples/sample-desk.svg', 'utf8');
    const out = await page.evaluate(async (text) => {
      const o = await (window as any).IMG.prepareImage(new File([text], 's.svg', { type: 'image/svg+xml' }));
      return { mime: o.mimeType, length: o.data.length };
    }, svg);
    expect(out.mime).toBe('image/png');
    expect(out.length).toBeGreaterThan(1000);
  });

  test('a PNG passes through and a corrupt file gives a clear ImageError', async ({ page }) => {
    await page.goto('about:blank');
    await page.addScriptTag({ content: bundle });
    const p = png();
    const res = await page.evaluate(async ({ b64 }) => {
      const IMG = (window as any).IMG;
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      const ok = await IMG.prepareImage(new File([bytes], 'a.png', { type: 'image/png' }));
      let err = '';
      try { await IMG.prepareImage(new File(['not an image'], 'b.png', { type: 'image/png' })); } catch (e: any) { err = e.name; }
      return { mime: ok.mimeType, err };
    }, { b64: p.buffer.toString('base64') });
    expect(res.mime).toBe('image/png');
    expect(res.err).toBe('ImageError');
  });
});
