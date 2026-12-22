import { diffLargeBody, isLargeBody, LARGE_BODY_LIMIT } from './largeBody';
import { maskTextLine } from './mask';

describe('largeBody', () => {
  it('S1/AC-6 flags a body above the limit as large', () => {
    expect(isLargeBody('x'.repeat(LARGE_BODY_LIMIT + 1))).toBe(true);
    expect(isLargeBody('x'.repeat(LARGE_BODY_LIMIT))).toBe(false);
  });

  it('S1/AC-6 diffs only the first part of a large body as text, with no structural diff', () => {
    const limit = 1000;
    const filler = 'line\n'.repeat(300);
    const result = diffLargeBody(`${filler}tail-A`, `${filler}tail-B`, limit);
    expect(result.truncated).toBe(true);
    expect(result.limit).toBe(limit);
    expect(result.rows.some((r) => r.text.includes('tail'))).toBe(false);
  });

  it('S1/AC-6 is not truncated below the limit', () => {
    expect(diffLargeBody('a', 'b').truncated).toBe(false);
  });

  it('S1/AC-4 masks an access_token cut by the truncation limit with no closing quote', () => {
    const limit = 200;
    const cut = `${'x'.repeat(170)}\n"access_token": "eyJhbGciOiJIUzI1NiJ9.cut`;
    const masked = diffLargeBody(cut, cut, limit).rows.map((r) => maskTextLine(r.text, [])).join('\n');
    expect(masked).toContain('"access_token": "<redacted>"');
    expect(masked).not.toContain('eyJhbGci');
  });
});
