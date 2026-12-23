import { isSensitiveName, REDACTED_VALUE } from './rules';

export type QueryPair = { key: string; value: string };

export const maskQueryParams = (pairs: QueryPair[]): QueryPair[] =>
  pairs.map(({ key, value }) => ({ key, value: isSensitiveName(key) ? REDACTED_VALUE : value }));

export const maskUrl = (url: string): string => {
  const hashIndex = url.indexOf('#');
  const hash = hashIndex === -1 ? '' : url.slice(hashIndex);
  const beforeHash = hashIndex === -1 ? url : url.slice(0, hashIndex);
  const queryIndex = beforeHash.indexOf('?');
  if (queryIndex === -1) return url;

  const base = beforeHash.slice(0, queryIndex);
  const masked = beforeHash
    .slice(queryIndex + 1)
    .split('&')
    .map((part) => {
      const eq = part.indexOf('=');
      const key = eq === -1 ? part : part.slice(0, eq);
      if (!isSensitiveName(decodeURIComponent(key.replace(/\+/g, ' ')))) return part;
      return eq === -1 ? part : `${key}=${REDACTED_VALUE}`;
    })
    .join('&');

  return `${base}?${masked}${hash}`;
};
