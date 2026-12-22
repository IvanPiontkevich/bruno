import { runCompareJob } from './diffWorker';

const entry = (status, data) => ({
  requestSent: { url: 'https://x.test/a', method: 'GET', headers: {}, data: undefined },
  response: { status, statusText: 'OK', headers: { 'content-type': 'application/json' }, data }
});

describe('runCompareJob', () => {
  it('S1/AC-6 posts a progress message before the result and returns the compared rows', () => {
    const messages = [];
    const result = runCompareJob({ entryA: entry(200, '{"a":1}'), entryB: entry(200, '{"a":2}'), secrets: [] }, (m) => messages.push(m));
    expect(messages.map((m) => m.type)).toEqual(['progress', 'result']);
    expect(messages[1].result).toBe(result);
    expect(result.responseChanges).toBeGreaterThan(0);
  });
});
