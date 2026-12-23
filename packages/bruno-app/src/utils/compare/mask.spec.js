import { maskRow, maskTextLine } from './mask';

const REDACTED = '<redacted>';

describe('maskTextLine', () => {
  it('S1/AC-4 masks a JSON key value that closes its quote', () => {
    expect(maskTextLine('  "access_token": "abc123"', [])).toBe(`  "access_token": "${REDACTED}"`);
  });

  it('S1/AC-4 masks a JSON key value cut by truncation with no closing quote', () => {
    expect(maskTextLine('"access_token": "eyJhbGciOi', [])).toBe(`"access_token": "${REDACTED}"`);
  });

  it('S1/AC-4 masks a key=value line', () => {
    expect(maskTextLine('grant=x&client_secret=zz9', [])).toBe(`grant=x&client_secret=${REDACTED}`);
  });

  it('S1/AC-4 leaves a non-sensitive key alone', () => {
    expect(maskTextLine('"name": "Ada"', [])).toBe('"name": "Ada"');
  });

  it('S1/AC-4 masks a secret value wherever it occurs in a line', () => {
    expect(maskTextLine('echo sup3rsecret', ['sup3rsecret'])).toBe(`echo ${REDACTED}`);
  });
});

describe('maskRow', () => {
  it('S1/AC-4 masks the value of a sensitive header by name and keeps the status', () => {
    const row = maskRow({ section: 'request', group: 'header', name: 'Authorization', maskName: 'Authorization', valueA: 'Bearer a', valueB: 'Bearer b', status: 'changed' });
    expect(row).toMatchObject({ valueA: REDACTED, valueB: REDACTED, status: 'changed' });
  });

  it('S1/AC-4 masks a password field of a form body by name', () => {
    const row = maskRow({ group: 'body', maskName: 'password', valueA: 'p1', valueB: '', status: 'removed' });
    expect(row.valueA).toBe(REDACTED);
  });

  it('S1/AC-4 masks a JSON body key at its path', () => {
    const row = maskRow({ group: 'body', maskName: 'access_token', valueA: '"t1"', valueB: '"t2"', status: 'changed' });
    expect(row).toMatchObject({ valueA: REDACTED, valueB: REDACTED });
  });

  it('S1/AC-4 masks a secret value in a URL row', () => {
    const row = maskRow({ group: 'url', valueA: 'https://x.test/hunter2pass', valueB: 'https://x.test/other', status: 'changed' }, ['hunter2pass']);
    expect(row.valueA).toBe(`https://x.test/${REDACTED}`);
  });

  it('S1/AC-4 does not value-mask an empty or short secret in a text row', () => {
    const row = maskRow({ kind: 'text', keyMask: false, valueA: 'abc', valueB: 'abc', status: 'same' }, ['', 'abc']);
    expect(row.valueA).toBe('abc');
  });

  it('S1/AC-4 keeps the raw status untouched when a masked value differs', () => {
    expect(maskRow({ group: 'query', maskName: 'api_key', valueA: '1', valueB: '2', status: 'changed' }).status).toBe('changed');
  });
});
