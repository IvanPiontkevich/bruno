import { maskQueryParams, maskUrl } from './url';
import { REDACTED_VALUE } from './rules';

describe('redaction url', () => {
  it('S1/AC-4 masks sensitive query parameter values and keeps order and repeats', () => {
    expect(maskUrl('https://x.test/a?api_key=abc123&tag=a&tag=b')).toBe(`https://x.test/a?api_key=${REDACTED_VALUE}&tag=a&tag=b`);
  });

  it('S1/AC-4 keeps a URL without a query and a fragment unchanged', () => {
    expect(maskUrl('https://x.test/a')).toBe('https://x.test/a');
    expect(maskUrl('https://x.test/a?page=2#top')).toBe('https://x.test/a?page=2#top');
  });

  it('S1/AC-4 masks a sensitive name even when it is percent-encoded', () => {
    expect(maskUrl('https://x.test/a?access%5Ftoken=zzz')).toBe(`https://x.test/a?access%5Ftoken=${REDACTED_VALUE}`);
  });

  it('S1/AC-4 masks sensitive pairs in a pair list', () => {
    expect(maskQueryParams([{ key: 'token', value: 'x' }, { key: 'q', value: 'y' }])).toEqual([
      { key: 'token', value: REDACTED_VALUE },
      { key: 'q', value: 'y' }
    ]);
  });
});
