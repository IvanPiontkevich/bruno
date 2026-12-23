import { parseBody, parseQueryPairs, splitUrl, toRawRequest, toRawResponse } from './requestAdapter';

describe('requestAdapter', () => {
  it('S1/AC-2 splits the URL and keeps repeated query keys in order', () => {
    const { base, query } = splitUrl('https://x.test/items?tag=a&tag=b&page=2');
    expect(base).toBe('https://x.test/items');
    expect(query).toEqual([
      { name: 'tag', value: 'a' },
      { name: 'tag', value: 'b' },
      { name: 'page', value: '2' }
    ]);
  });

  it('S1/AC-2 keeps a query parameter without a value', () => {
    expect(parseQueryPairs('flag&x=1')).toEqual([{ name: 'flag', value: '' }, { name: 'x', value: '1' }]);
  });

  it('S1/AC-2 takes headers from the history object and matches content type in any case', () => {
    const raw = toRawRequest({ url: 'https://x.test', method: 'POST', headers: { 'content-type': 'application/json' }, data: '{"a":1}' });
    expect(raw.headers).toEqual([{ name: 'content-type', value: 'application/json' }]);
    expect(raw.body).toMatchObject({ mode: 'json', valid: true, value: { a: 1 } });
  });

  it('S1/AC-4 reads a form-urlencoded body as ordered name and value pairs', () => {
    expect(parseBody('user=a&password=p+1%21', 'application/x-www-form-urlencoded')).toEqual({
      mode: 'form',
      pairs: [{ name: 'user', value: 'a' }, { name: 'password', value: 'p 1!' }]
    });
  });

  it('S1/AC-4 reads multipart parts by name and ignores the boundary value', () => {
    const text = '--AAA\r\nContent-Disposition: form-data; name="client_secret"\r\n\r\nxyz123\r\n--AAA--\r\n';
    const body = parseBody(text, 'multipart/form-data; boundary=AAA');
    expect(body.mode).toBe('multipart');
    expect(body.pairs).toEqual([{ name: 'client_secret', value: 'xyz123' }]);
  });

  it('S1/AC-2 falls back to text mode for an invalid JSON body', () => {
    expect(parseBody('{bad', 'application/json')).toMatchObject({ mode: 'json', valid: false, text: '{bad' });
  });

  it('S1/AC-5 reads a failed response with its error message', () => {
    expect(toRawResponse({ error: { message: 'timeout' } })).toMatchObject({ status: null, error: 'timeout' });
  });
});
