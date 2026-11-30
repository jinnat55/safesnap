import { describe, expect, it } from 'vitest';
import { toSource } from '../src/scanner/firebaseScanner';

describe('toSource', () => {
  it('maps the SDK lowercase values', () => {
    expect(toSource('on_device', 'IN_CLOUD')).toBe('ON_DEVICE');
    expect(toSource('in_cloud', 'ON_DEVICE')).toBe('IN_CLOUD');
  });
  it('is not case sensitive', () => {
    expect(toSource('ON_DEVICE', 'IN_CLOUD')).toBe('ON_DEVICE');
  });
  it('falls back to the requested mode when the SDK gives nothing', () => {
    expect(toSource(undefined, 'ON_DEVICE')).toBe('ON_DEVICE');
    expect(toSource(undefined, 'IN_CLOUD')).toBe('IN_CLOUD');
  });
});
