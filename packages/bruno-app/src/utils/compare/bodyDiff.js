import { diffLines } from 'diff';

const splitLines = (value) => {
  const lines = value.split('\n');
  if (lines.length && lines[lines.length - 1] === '') lines.pop();
  return lines;
};

export const diffTextLines = (textA = '', textB = '') => {
  const rows = [];
  let lineA = 0;
  let lineB = 0;
  diffLines(textA, textB).forEach((part) => {
    splitLines(part.value).forEach((text) => {
      if (part.added) {
        lineB++;
        rows.push({ kind: 'added', text, lineA: null, lineB });
      } else if (part.removed) {
        lineA++;
        rows.push({ kind: 'removed', text, lineA, lineB: null });
      } else {
        lineA++;
        lineB++;
        rows.push({ kind: 'same', text, lineA, lineB });
      }
    });
  });
  return rows;
};

const hashString = (value) => {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
};

const decodedSize = (base64) => Math.floor((base64.length * 3) / 4) - (base64.match(/=*$/)?.[0].length ?? 0);

export const fingerprintBody = (value = '', encoded = false) => ({
  size: encoded ? decodedSize(value) : value.length,
  hash: hashString(value)
});

export const compareBinary = (a, b) => ({
  status: a.size === b.size && a.hash === b.hash ? 'same' : 'changed',
  sizeA: a.size,
  sizeB: b.size,
  hashA: a.hash,
  hashB: b.hash
});
