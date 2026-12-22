import { diffLines } from 'diff';
import { hashString } from './mask';

export const DIFF_MAX_EDIT_LENGTH = 5000;

const splitLines = (value) => {
  const lines = value.split('\n');
  if (lines.length && lines[lines.length - 1] === '') lines.pop();
  return lines;
};

const unalignedRows = (textA, textB) => [
  ...splitLines(textA).map((text, index) => ({ kind: 'removed', text, lineA: index + 1, lineB: null })),
  ...splitLines(textB).map((text, index) => ({ kind: 'added', text, lineA: null, lineB: index + 1 }))
];

export const diffTextLines = (textA = '', textB = '') => {
  const parts = diffLines(textA, textB, { maxEditLength: DIFF_MAX_EDIT_LENGTH });
  if (!parts) return { rows: unalignedRows(textA, textB), limited: true };
  const rows = [];
  let lineA = 0;
  let lineB = 0;
  parts.forEach((part) => {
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
  return { rows, limited: false };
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
