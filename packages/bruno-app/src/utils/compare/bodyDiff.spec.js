import { diffTextLines, compareBinary, fingerprintBody } from './bodyDiff';

describe('diffTextLines', () => {
  it('S1/AC-2 marks a changed line as removed and added', () => {
    const { rows } = diffTextLines('a\nb\nc', 'a\nX\nc');
    expect(rows.map((r) => r.kind)).toEqual(['same', 'removed', 'added', 'same']);
    expect(rows[1].text).toBe('b');
    expect(rows[2].text).toBe('X');
  });

  it('S1/AC-2 shows identical text as all same rows', () => {
    expect(diffTextLines('x\ny', 'x\ny').rows.every((r) => r.kind === 'same')).toBe(true);
  });

  it('S1/AC-2 compares JSON against HTML as text lines (EC-2)', () => {
    const { rows } = diffTextLines('{"a": 1}', '<html></html>');
    expect(rows.filter((r) => r.kind !== 'same')).toHaveLength(2);
  });
});

describe('diffTextLines limit', () => {
  it('S1/AC-2 reports that the line diff stopped at its edit limit', () => {
    const many = (prefix) => Array.from({ length: 6000 }, (_, i) => `${prefix}${i}`).join('\n');
    expect(diffTextLines(many('a'), many('b')).limited).toBe(true);
    expect(diffTextLines('a\nb', 'a\nb').limited).toBe(false);
  });
});

describe('compareBinary', () => {
  it('S1/AC-2 reports equal binary bodies as identical with size and hash', () => {
    const result = compareBinary(fingerprintBody('AAEC', true), fingerprintBody('AAEC', true));
    expect(result).toMatchObject({ status: 'same', sizeA: 3, sizeB: 3 });
    expect(result.hashA).toBe(result.hashB);
  });

  it('S1/AC-3 reports differing binary bodies as differs with their sizes and hashes', () => {
    const result = compareBinary(fingerprintBody('AAEC', true), fingerprintBody('AAECBA==', true));
    expect(result.status).toBe('changed');
    expect(result.sizeB).toBe(4);
    expect(result.hashA).not.toBe(result.hashB);
  });

  it('S1/AC-2 reports bodies of different size as differs', () => {
    expect(compareBinary(fingerprintBody('ab'), fingerprintBody('abc')).status).toBe('changed');
  });
});
