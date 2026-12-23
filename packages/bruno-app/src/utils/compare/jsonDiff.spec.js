import { diffJson } from './jsonDiff';

describe('diffJson', () => {
  it('S1/AC-3 ignores object key order', () => {
    expect(diffJson({ a: 1, b: 2 }, { b: 2, a: 1 })).toEqual([]);
  });

  it('S1/AC-3 treats array order as significant and reports each moved element by path', () => {
    const changes = diffJson({ list: [1, 2, 3] }, { list: [3, 2, 1] });
    expect(changes.map((c) => c.path)).toEqual(['$.list[0]', '$.list[2]']);
  });

  it('S1/AC-3 reports a nested value with its JSON path', () => {
    const changes = diffJson({ data: { items: [{ price: 1 }, { price: 2 }, { price: 3 }] } },
      { data: { items: [{ price: 1 }, { price: 2 }, { price: 4 }] } });
    expect(changes).toEqual([{ path: '$.data.items[2].price', key: 'price', status: 'changed', valueA: '3', valueB: '4' }]);
  });

  it('S1/AC-3 reports added and removed keys with the key name', () => {
    expect(diffJson({ a: 1 }, { b: 2 })).toEqual([
      { path: '$.a', key: 'a', status: 'removed', valueA: '1', valueB: '' },
      { path: '$.b', key: 'b', status: 'added', valueA: '', valueB: '2' }
    ]);
  });

  it('S1/AC-3 quotes a key that is not an identifier in the path', () => {
    expect(diffJson({ 'x-id': 1 }, { 'x-id': 2 })[0].path).toBe('$["x-id"]');
  });

  it('S1/AC-4 masks every value below a sensitive key, not only the key itself', () => {
    expect(diffJson({ token: { value: 'a' } }, { token: { value: 'b' } })).toEqual([
      { path: '$.token.value', key: 'value', status: 'changed', valueA: '<redacted>', valueB: '<redacted>' }
    ]);
  });
});
