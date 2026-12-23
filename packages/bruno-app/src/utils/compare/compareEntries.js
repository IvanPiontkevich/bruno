import { toRawRequest, toRawResponse } from './requestAdapter';
import { diffJson } from './jsonDiff';
import { compareBinary, diffTextLines, fingerprintBody } from './bodyDiff';
import { diffLargeBody, isLargeBody } from './largeBody';
import { isSensitiveName } from '@usebruno/common';
import { maskRow, maskTextLine, placeholderFor, protectText, protectTree } from './mask';

const sameText = (a, b) => String(a ?? '') === String(b ?? '');

const scalarRow = (group, name, valueA, valueB, extra = {}) => ({
  group,
  name,
  maskName: name,
  valueA: String(valueA ?? ''),
  valueB: String(valueB ?? ''),
  status: sameText(valueA, valueB) ? 'same' : 'changed',
  ...extra
});

const keyedPairs = (pairs, normalizeName) => {
  const occurrences = new Map();
  return pairs.map((pair) => {
    const name = normalizeName(pair.name);
    const occurrence = occurrences.get(name) ?? 0;
    occurrences.set(name, occurrence + 1);
    return [`${name}#${occurrence}`, pair];
  });
};

const pairRows = (group, listA, listB, normalizeName = (name) => name) => {
  const mapA = new Map(keyedPairs(listA, normalizeName));
  const mapB = new Map(keyedPairs(listB, normalizeName));
  return [...new Set([...mapA.keys(), ...mapB.keys()])].map((key) => {
    const pairA = mapA.get(key);
    const pairB = mapB.get(key);
    const name = (pairA ?? pairB).name;
    let status = 'same';
    if (!pairA) status = 'added';
    else if (!pairB) status = 'removed';
    else if (!sameText(pairA.value, pairB.value)) status = 'changed';
    return { group, name, maskName: name, valueA: pairA?.value ?? '', valueB: pairB?.value ?? '', status };
  });
};

const headerRows = (group, headersA, headersB) => pairRows(group, headersA, headersB, (name) => name.toLowerCase());

const pairLine = (pair) => {
  const value = isSensitiveName(pair.name) ? placeholderFor(pair.value) : pair.value.replace(/\r\n|\r|\n/g, '\\n');
  return `${pair.name}=${value}`;
};

const bodyText = (body) => {
  if (body.mode === 'form' || body.mode === 'multipart') return body.pairs.map(pairLine).join('\n');
  if (body.mode === 'json') return body.valid ? JSON.stringify(protectTree(body.value), null, 2) : protectText(body.text);
  return body.text ?? '';
};

const textRows = (group, lineRows) =>
  lineRows.map((row) => ({
    group,
    kind: 'text',
    keyMask: true,
    status: row.kind,
    valueA: row.kind === 'added' ? '' : row.text,
    valueB: row.kind === 'removed' ? '' : row.text
  }));

const bodyRows = (group, bodyA, bodyB) => {
  const notices = [];
  if (bodyA.mode === 'none' && bodyB.mode === 'none') return { rows: [], notices };
  ['A', 'B'].forEach((side, index) => {
    const body = index === 0 ? bodyA : bodyB;
    if (body.mode === 'json' && !body.valid) notices.push({ kind: 'invalidJson', group, side });
  });

  if (bodyA.mode === 'redacted' || bodyB.mode === 'redacted') {
    const row = { group, name: 'body', maskName: 'body', status: 'not compared', valueA: bodyText(bodyA), valueB: bodyText(bodyB) };
    return { rows: [row], notices };
  }

  if (bodyA.mode === 'binary' || bodyB.mode === 'binary') {
    const fingerprint = (body) => (body.buffer
      ? fingerprintBody(body.buffer, true)
      : fingerprintBody(bodyText(body)));
    const { status, sizeA, sizeB, hashA, hashB } = compareBinary(fingerprint(bodyA), fingerprint(bodyB));
    const row = { group, name: 'file', maskName: 'file', status, valueA: `${sizeA} bytes, hash ${hashA}`, valueB: `${sizeB} bytes, hash ${hashB}` };
    return { rows: [row], notices };
  }

  const textA = bodyText(bodyA);
  const textB = bodyText(bodyB);
  if (isLargeBody(textA) || isLargeBody(textB)) {
    const large = diffLargeBody(textA, textB);
    notices.push({ kind: 'largeBody', group, limit: large.limit });
    if (large.limited) notices.push({ kind: 'diffLimited', group });
    return { rows: textRows(group, large.rows), notices };
  }

  if (bodyA.mode === 'json' && bodyB.mode === 'json' && bodyA.valid && bodyB.valid) {
    const rows = diffJson(bodyA.value, bodyB.value).map((change) => ({
      group,
      name: change.path,
      maskName: change.key,
      status: change.status,
      valueA: change.valueA,
      valueB: change.valueB
    }));
    return { rows, notices };
  }

  if (bodyA.mode === bodyB.mode && (bodyA.mode === 'form' || bodyA.mode === 'multipart')) {
    return { rows: pairRows(group, bodyA.pairs, bodyB.pairs), notices };
  }

  const diff = diffTextLines(textA, textB);
  if (diff.limited) notices.push({ kind: 'diffLimited', group });
  return { rows: textRows(group, diff.rows), notices };
};

const requestRows = (rawA, rawB) => [
  scalarRow('request', 'method', rawA.method, rawB.method),
  scalarRow('url', 'url', rawA.url, rawB.url),
  ...pairRows('query', rawA.query, rawB.query),
  ...headerRows('header', rawA.headers, rawB.headers)
];

const responseRows = (rawA, rawB) => [
  scalarRow('response', 'status', rawA.status, rawB.status),
  scalarRow('response', 'statusText', rawA.statusText, rawB.statusText),
  scalarRow('response', 'duration', rawA.duration, rawB.duration, { metric: true }),
  scalarRow('response', 'size', rawA.size, rawB.size, { metric: true }),
  scalarRow('response', 'error', rawA.error, rawB.error),
  ...headerRows('responseHeader', rawA.headers, rawB.headers)
];

const failedRunNotices = (rawA, rawB, secrets) => [
  ...(rawA.error ? [{ kind: 'failedRun', side: 'A', message: maskTextLine(rawA.error, secrets) }] : []),
  ...(rawB.error ? [{ kind: 'failedRun', side: 'B', message: maskTextLine(rawB.error, secrets) }] : [])
];

const countsAsChange = (row) => !row.metric && row.status !== 'same' && row.status !== 'not compared';

const countChanges = (rows) => rows.filter(countsAsChange).length;

export const compareEntries = (entryA, entryB, secrets = []) => {
  if (!entryA || !entryB) {
    return { request: [], response: [], requestChanges: 0, responseChanges: 0, notices: [{ kind: 'deleted' }] };
  }
  const rawRequestA = toRawRequest(entryA.requestSent);
  const rawRequestB = toRawRequest(entryB.requestSent);
  const rawResponseA = toRawResponse(entryA.response);
  const rawResponseB = toRawResponse(entryB.response);

  const requestBody = bodyRows('body', rawRequestA.body, rawRequestB.body);
  const responseBody = bodyRows('responseBody', rawResponseA.body, rawResponseB.body);

  const request = [...requestRows(rawRequestA, rawRequestB), ...requestBody.rows].map((row) => maskRow(row, secrets));
  const response = [...responseRows(rawResponseA, rawResponseB), ...responseBody.rows].map((row) => maskRow(row, secrets));

  return {
    request,
    response,
    requestChanges: countChanges(request),
    responseChanges: countChanges(response),
    notices: [...requestBody.notices, ...responseBody.notices, ...failedRunNotices(rawResponseA, rawResponseB, secrets)]
  };
};
