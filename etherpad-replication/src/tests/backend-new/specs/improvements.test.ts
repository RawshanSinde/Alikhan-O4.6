'use strict';
/**
 * Offline unit tests for src/node/improvements/.
 * No external services required (no database, no network).
 */
import {describe, it, expect} from 'vitest';
import {
  SYSTEM_AUTHOR_ID, HEX_COLOR_RE, isValidHexColor,
  isInt, checkValidRev, assertRevInRange,
  safeDecodeURIComponent,
} from '../../../node/improvements';

describe('improvements/constants', () => {
  it('SYSTEM_AUTHOR_ID matches canonical value', () => {
    expect(SYSTEM_AUTHOR_ID).toBe('a.etherpad-system');
  });
  it('is a non-empty string with a.* prefix', () => {
    expect(typeof SYSTEM_AUTHOR_ID).toBe('string');
    expect(SYSTEM_AUTHOR_ID.startsWith('a.')).toBe(true);
  });
});

describe('improvements/validators — isValidHexColor', () => {
  it('accepts 6-digit hex', () => {
    expect(isValidHexColor('#FF0000')).toBe(true);
    expect(isValidHexColor('#00ff00')).toBe(true);
  });
  it('accepts 3-digit hex', () => {
    expect(isValidHexColor('#FFF')).toBe(true);
    expect(isValidHexColor('#abc')).toBe(true);
  });
  it('rejects missing #', () => {
    expect(isValidHexColor('FF0000')).toBe(false);
  });
  it('rejects invalid hex digits', () => {
    expect(isValidHexColor('#GGGGGG')).toBe(false);
  });
  it('rejects wrong lengths', () => {
    expect(isValidHexColor('#12')).toBe(false);
    expect(isValidHexColor('#1234567')).toBe(false);
  });
  it('rejects non-string', () => {
    expect(isValidHexColor(null as any)).toBe(false);
    expect(isValidHexColor(123 as any)).toBe(false);
  });
  it('HEX_COLOR_RE is a RegExp', () => {
    expect(HEX_COLOR_RE).toBeInstanceOf(RegExp);
  });
});

describe('improvements/validators — isInt', () => {
  it('true for integers', () => {
    expect(isInt(0)).toBe(true);
    expect(isInt(42)).toBe(true);
    expect(isInt(-5)).toBe(true);
  });
  it('false for floats', () => {
    expect(isInt(1.5)).toBe(false);
    expect(isInt(0.1)).toBe(false);
  });
  it('false for NaN', () => {
    expect(isInt(NaN)).toBe(false);
  });
});

describe('improvements/validators — checkValidRev', () => {
  it('accepts valid integers', () => {
    expect(checkValidRev(0)).toBe(0);
    expect(checkValidRev(42)).toBe(42);
  });
  it('parses string revisions', () => {
    expect(checkValidRev('7')).toBe(7);
    expect(checkValidRev('0')).toBe(0);
  });
  it('throws on NaN', () => {
    expect(() => checkValidRev('abc')).toThrow('not a number');
  });
  it('throws on negative (corrected message)', () => {
    expect(() => checkValidRev(-1)).toThrow('negative');
  });
  it('throws on float', () => {
    expect(() => checkValidRev(1.5)).toThrow('float');
  });
  it('error name is apierror', () => {
    try { checkValidRev('xyz'); }
    catch (e: any) { expect(e.name).toBe('apierror'); }
  });
});

describe('improvements/validators — assertRevInRange', () => {
  it('no throw when rev <= headRev', () => {
    expect(() => assertRevInRange(0, 10)).not.toThrow();
    expect(() => assertRevInRange(10, 10)).not.toThrow();
  });
  it('throws when rev > headRev', () => {
    expect(() => assertRevInRange(11, 10)).toThrow('head revision');
  });
  it('error name is apierror', () => {
    try { assertRevInRange(5, 3); }
    catch (e: any) { expect(e.name).toBe('apierror'); }
  });
});

describe('improvements/sanitizers — safeDecodeURIComponent', () => {
  it('decodes well-formed strings', () => {
    expect(safeDecodeURIComponent('hello%20world')).toBe('hello world');
  });
  it('returns null for malformed escapes', () => {
    expect(safeDecodeURIComponent('%ZZ')).toBeNull();
    expect(safeDecodeURIComponent('%E0%A4%')).toBeNull();
  });
  it('returns null for non-strings', () => {
    expect(safeDecodeURIComponent(null)).toBeNull();
    expect(safeDecodeURIComponent(undefined)).toBeNull();
    expect(safeDecodeURIComponent(123)).toBeNull();
  });
  it('returns empty string for empty input', () => {
    expect(safeDecodeURIComponent('')).toBe('');
  });
});

describe('improvements — backwards-compat wrapper', () => {
  it('checkValidRev.ts re-exports work', async () => {
    const w = await import('../../../node/utils/checkValidRev');
    expect(w.checkValidRev(5)).toBe(5);
    expect(w.isInt(3)).toBe(true);
    expect(w.isInt(3.5)).toBe(false);
    expect(() => w.checkValidRev(-1)).toThrow();
  });
});
