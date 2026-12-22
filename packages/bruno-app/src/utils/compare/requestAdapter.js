const safeDecode = (value) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

const decodeFormPart = (value) => safeDecode(value.replace(/\+/g, ' '));

export const parseQueryPairs = (query = '', decode = safeDecode) =>
  query
    .split('&')
    .filter((part) => part !== '')
    .map((part) => {
      const eq = part.indexOf('=');
      return eq === -1
        ? { name: decode(part), value: '' }
        : { name: decode(part.slice(0, eq)), value: decode(part.slice(eq + 1)) };
    });

export const splitUrl = (url = '') => {
  const hashIndex = url.indexOf('#');
  const beforeHash = hashIndex === -1 ? url : url.slice(0, hashIndex);
  const queryIndex = beforeHash.indexOf('?');
  if (queryIndex === -1) return { base: beforeHash, query: [] };
  return {
    base: beforeHash.slice(0, queryIndex),
    query: parseQueryPairs(beforeHash.slice(queryIndex + 1))
  };
};

export const headerList = (headers) => {
  if (Array.isArray(headers)) return headers.map((h) => ({ name: String(h.name), value: String(h.value ?? '') }));
  return Object.entries(headers || {}).map(([name, value]) => ({ name, value: String(value ?? '') }));
};

const findHeader = (headers, name) => headers.find((h) => h.name.toLowerCase() === name);

export const getFullContentType = (headers) => findHeader(headerList(headers), 'content-type')?.value || '';

const mediaType = (contentType) => contentType.split(';')[0].trim().toLowerCase();

const BINARY_TYPE = /^(image|audio|video|font)\/|octet-stream|application\/(pdf|zip|gzip)/;

const parseMultipartParts = (text, contentType) => {
  const boundaryMatch = contentType.match(/boundary=("?)([^";]+)\1/i);
  const boundary = boundaryMatch ? boundaryMatch[2] : (text.match(/^--([^\r\n]+)/)?.[1] || '');
  if (!boundary) return [];
  return text
    .split(`--${boundary}`)
    .slice(1)
    .filter((segment) => !segment.startsWith('--'))
    .map((segment) => {
      const body = segment.replace(/^\r?\n/, '');
      const headerEnd = body.search(/\r?\n\r?\n/);
      const headerBlock = headerEnd === -1 ? body : body.slice(0, headerEnd);
      const value = headerEnd === -1 ? '' : body.slice(headerEnd).replace(/^\r?\n\r?\n/, '').replace(/\r?\n$/, '');
      const name = headerBlock.match(/name="([^"]*)"/i)?.[1] ?? '';
      return { name, value };
    });
};

export const REDACTED_BODY = '<request body redacted>';

export const parseBody = (data, fullContentType = '', dataBuffer = null) => {
  if (data === null || data === undefined || data === '') return { mode: 'none' };
  if (data === REDACTED_BODY) return { mode: 'redacted', text: data };
  const type = mediaType(fullContentType);
  if (type.includes('x-www-form-urlencoded')) {
    const pairs = typeof data === 'string'
      ? parseQueryPairs(data, decodeFormPart)
      : Object.entries(data).map(([name, value]) => ({ name, value: String(value) }));
    return { mode: 'form', pairs };
  }
  if (type === 'multipart/form-data') {
    return { mode: 'multipart', pairs: parseMultipartParts(String(data), fullContentType) };
  }
  if (type.includes('json')) {
    if (typeof data !== 'string') return { mode: 'json', valid: true, value: data, text: JSON.stringify(data, null, 2) };
    try {
      return { mode: 'json', valid: true, value: JSON.parse(data), text: data };
    } catch {
      return { mode: 'json', valid: false, text: data };
    }
  }
  if (BINARY_TYPE.test(type)) return { mode: 'binary', text: String(data), buffer: dataBuffer };
  return { mode: 'text', text: typeof data === 'string' ? data : JSON.stringify(data, null, 2) };
};

export const toRawRequest = (requestSent) => {
  const sent = requestSent ?? {};
  const headers = headerList(sent.headers);
  const { base, query } = splitUrl(sent.url || '');
  const fullContentType = getFullContentType(sent.headers);
  return {
    method: sent.method || '',
    url: base,
    query,
    headers,
    body: parseBody(sent.data, fullContentType)
  };
};

export const toRawResponse = (response) => {
  const res = response ?? {};
  const headers = headerList(res.headers);
  return {
    status: res.status ?? null,
    statusText: res.statusText || '',
    headers,
    duration: res.duration ?? null,
    size: res.size ?? null,
    error: res.error ? String(res.error.message || res.error) : '',
    body: parseBody(res.data, getFullContentType(res.headers), res.dataBuffer ?? null)
  };
};

export { parseMultipartParts };
