import { compareEntries } from './compareEntries';

const visible = (rows) => rows.flatMap((r) => [r.valueA, r.valueB]).join('\n');

const run = ({ url = 'https://x.test/api', headers = {}, data, status = 200, body, error } = {}) => ({
  type: 'request',
  requestSent: { url, method: 'POST', headers: { 'content-type': 'application/json', ...headers }, data: undefined },
  response: { status, statusText: 'OK', headers: { 'content-type': 'application/json' }, data: body ?? data, duration: 12, size: 10, error }
});

describe('compareEntries', () => {
  it('S1/AC-5 reports a failed run with its error and a notice for that side', () => {
    const result = compareEntries(run({ body: '{"ok":true}' }), run({ body: undefined, error: { message: 'timeout' } }));
    expect(result.response.find((r) => r.name === 'error')).toMatchObject({ valueA: '', valueB: 'timeout', status: 'changed' });
    expect(result.notices).toContainEqual(expect.objectContaining({ kind: 'failedRun', side: 'B' }));
  });

  it('S1/AC-5 falls back to a text diff with a non-blocking notice when a JSON body is invalid', () => {
    const result = compareEntries(run({ body: '{"a": 1}' }), run({ body: '{bad' }));
    expect(result.notices).toContainEqual(expect.objectContaining({ kind: 'invalidJson', side: 'B' }));
    expect(result.response.some((r) => r.kind === 'text' && r.status === 'removed')).toBe(true);
  });

  it('S1/AC-5 diffs JSON bodies structurally with JSON paths and counts changes per side', () => {
    const result = compareEntries(run({ body: '{"items":[{"p":1}]}' }), run({ body: '{"items":[{"p":2}]}' }));
    expect(result.response.find((r) => r.name === '$.items[0].p')).toMatchObject({ valueA: '1', valueB: '2', status: 'changed' });
    expect(result.requestChanges).toBe(0);
    expect(result.responseChanges).toBe(1);
  });

  it('S1/AC-5 reports a removed request header and a changed URL query value', () => {
    const a = run({ url: 'https://x.test/api?page=1', headers: { 'X-Trace': 'a' } });
    const b = run({ url: 'https://x.test/api?page=2' });
    const result = compareEntries(a, b);
    expect(result.request.find((r) => r.name === 'page')).toMatchObject({ valueA: '1', valueB: '2', status: 'changed' });
    expect(result.request.find((r) => r.name === 'X-Trace')).toMatchObject({ status: 'removed' });
  });

  it('S1/AC-5 masks a sensitive header value in the display rows', () => {
    const a = run({ headers: { Authorization: 'Bearer one' } });
    const b = run({ headers: { Authorization: 'Bearer two' } });
    const row = compareEntries(a, b).request.find((r) => r.name === 'Authorization');
    expect(row).toMatchObject({ valueA: '<redacted>', valueB: '<redacted>', status: 'changed' });
  });

  it('S1/AC-6 truncates a body over 5 MB to a text diff with a notice naming the limit', () => {
    const big = `${'x'.repeat(5 * 1024 * 1024 + 10)}`;
    const result = compareEntries(run({ body: big }), run({ body: `${big}y` }));
    expect(result.notices).toContainEqual(expect.objectContaining({ kind: 'largeBody', limit: 5 * 1024 * 1024 }));
    const bodyRows = result.response.filter((r) => r.group === 'responseBody');
    expect(bodyRows.length).toBeGreaterThan(0);
    expect(bodyRows.every((r) => r.kind === 'text')).toBe(true);
  });

  it('S1/AC-5 reports file bodies as differs when their content differs', () => {
    const result = compareEntries(
      { ...run(), response: { status: 200, headers: { 'content-type': 'image/png' }, data: 'PNG-A' } },
      { ...run(), response: { status: 200, headers: { 'content-type': 'image/png' }, data: 'PNG-B' } }
    );
    expect(result.response.find((r) => r.name === 'file').status).toBe('changed');
  });

  it('S1/AC-5 reports file bodies as identical when their content matches', () => {
    const result = compareEntries(
      { ...run(), response: { status: 200, headers: { 'content-type': 'image/png' }, data: 'PNG-A' } },
      { ...run(), response: { status: 200, headers: { 'content-type': 'image/png' }, data: 'PNG-A' } }
    );
    expect(result.response.find((r) => r.name === 'file').status).toBe('same');
  });

  it('S1/AC-5 does not count duration and size rows as changes', () => {
    const result = compareEntries(
      { ...run(), response: { status: 200, headers: {}, data: '{}', duration: 10, size: 2 } },
      { ...run(), response: { status: 200, headers: {}, data: '{}', duration: 99, size: 2 } }
    );
    const metric = result.response.find((r) => r.name === 'duration');
    expect(metric).toMatchObject({ metric: true });
    expect(result.responseChanges).toBe(0);
  });

  it('S1/AC-5 never reports a redacted request body as identical', () => {
    const redacted = { ...run(), requestSent: { url: 'https://x.test/api', method: 'POST', headers: { 'content-type': 'text/plain' }, data: '<request body redacted>' } };
    const result = compareEntries(redacted, redacted);
    expect(result.request.find((r) => r.name === 'body')).toMatchObject({ status: 'not compared' });
  });

  it('S1/AC-5 reports a deleted entry as a notice with no rows', () => {
    const result = compareEntries(run({ body: '{}' }), undefined);
    expect(result).toMatchObject({ request: [], response: [], notices: [{ kind: 'deleted' }] });
  });

  it('S1/AC-4 masks a form value with & and , in a text diff against a JSON body', () => {
    const form = run({ headers: { 'content-type': 'application/x-www-form-urlencoded' } });
    const a = { ...form, requestSent: { ...form.requestSent, headers: { 'content-type': 'application/x-www-form-urlencoded' }, data: 'client_secret=a%26b%2Cc' } };
    const b = { ...run(), requestSent: { ...run().requestSent, data: '{"x":1}' } };
    const result = compareEntries(a, b);
    const shown = visible(result.request);
    expect(shown).not.toContain('a%26b');
    expect(shown).not.toContain('a&b');
    expect(shown).toContain('client_secret=<redacted>');
  });

  it('S1/AC-4 masks a multiline multipart password in a text diff against a JSON body', () => {
    const data = `--XX\r\nContent-Disposition: form-data; name="password"\r\n\r\nline1\nline2\r\n--XX--`;
    const a = { ...run(), requestSent: { url: 'https://x.test/api', method: 'POST', headers: { 'content-type': 'multipart/form-data; boundary=XX' }, data } };
    const b = { ...run(), requestSent: { ...run().requestSent, data: '{"x":1}' } };
    const shown = visible(compareEntries(a, b).request);
    expect(shown).not.toContain('line1');
    expect(shown).not.toContain('line2');
    expect(shown).toContain('password=<redacted>');
  });

  it('S1/AC-4 masks an array under a sensitive key in invalid JSON and still reports the change', () => {
    const result = compareEntries(run({ body: '{"token": ["x"]' }), run({ body: '{"token": ["y"]' }));
    const shown = visible(result.response);
    expect(shown).not.toMatch(/x"|y"/);
    expect(result.response.some((r) => r.kind === 'text' && r.status !== 'same')).toBe(true);
  });
});
