import { isSensitiveName, REDACTED_VALUE } from '@usebruno/common';
import { redactTree } from './mask';
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const hasKey = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const raw = (value) => (value === undefined ? '' : JSON.stringify(value));
const shown = (value, sensitive) => {
  if (value === undefined) return '';
  return sensitive ? REDACTED_VALUE : JSON.stringify(redactTree(value));
};
const SIMPLE_KEY = /^[A-Za-z_$][\w$]*$/;
const segment = (key) => (SIMPLE_KEY.test(key) ? `.${key}` : `[${JSON.stringify(key)}]`);

export const diffJson = (a, b, path = '$', out = [], key = undefined, sensitive = false) => {
  if (isObject(a) && isObject(b)) {
    const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])];
    keys.forEach((k) => {
      const childPath = `${path}${segment(k)}`;
      const childSensitive = sensitive || isSensitiveName(k);
      if (!hasKey(b, k)) out.push({ path: childPath, key: k, status: 'removed', valueA: shown(a[k], childSensitive), valueB: '' });
      else if (!hasKey(a, k)) out.push({ path: childPath, key: k, status: 'added', valueA: '', valueB: shown(b[k], childSensitive) });
      else diffJson(a[k], b[k], childPath, out, k, childSensitive);
    });
    return out;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    const count = Math.max(a.length, b.length);
    for (let i = 0; i < count; i++) {
      const childPath = `${path}[${i}]`;
      if (i >= b.length) out.push({ path: childPath, key, status: 'removed', valueA: shown(a[i], sensitive), valueB: '' });
      else if (i >= a.length) out.push({ path: childPath, key, status: 'added', valueA: '', valueB: shown(b[i], sensitive) });
      else diffJson(a[i], b[i], childPath, out, key, sensitive);
    }
    return out;
  }
  if (raw(a) !== raw(b)) {
    out.push({ path, key, status: 'changed', valueA: shown(a, sensitive), valueB: shown(b, sensitive) });
  }
  return out;
};
