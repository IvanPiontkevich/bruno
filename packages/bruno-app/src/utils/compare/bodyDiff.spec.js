import { diffTextLines, compareBinary } from './bodyDiff';

describe('diffTextLines', () => {
  it('S1/AC-2 marks a changed line as removed and added', () => {
    const rows = diffTextLines('a\nb\nc', 'a\nX\nc');
    expect(rows.map((r) => r.kind)).toEqual(['same', 'removed', 'added', 'same']);
    expect(rows[1].text).toBe('b');
    expect(rows[2].text).toBe('X');
  });

  it('S1/AC-2 shows identical text as all same rows', () => {
    expect(diffTextLines('x\ny', 'x\ny').every((r) => r.kind === 'same')).toBe(true);
  });

  it('S1/AC-2 compares JSON against HTML as text lines (EC-2)', () => {
    const rows = diffTextLines('{"a": 1}', '<html></html>');
    expect(rows.filter((r) => r.kind !== 'same')).toHaveLength(2);
  });
});

describe('compareBinary', () => {
  it('S1/AC-3 reports file bodies as not compared, never identical, with size and hash', () => {
    const result = compareBinary('ab', 'ab');
    expect(result).toMatchObject({ status: 'not compared', sizeA: 2, sizeB: 2 });
    expect(result.hashA).toBe(result.hashB);
  });

  it('S1/AC-3 reports differing file bodies with their sizes and hashes', () => {
    const result = compareBinary('ab', 'abc');
    expect(result.status).toBe('not compared');
    expect(result.sizeB).toBe(3);
    expect(result.hashA).not.toBe(result.hashB);
  });
});
