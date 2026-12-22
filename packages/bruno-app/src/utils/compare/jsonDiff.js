const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const hasKey = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const stringify = (value) => (value === undefined ? '' : JSON.stringify(value));
const SIMPLE_KEY = /^[A-Za-z_$][\w$]*$/;
const segment = (key) => (SIMPLE_KEY.test(key) ? `.${key}` : `[${JSON.stringify(key)}]`);

export const diffJson = (a, b, path = '$', out = [], key = undefined) => {
  if (isObject(a) && isObject(b)) {
    const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])];
    keys.forEach((k) => {
      const childPath = `${path}${segment(k)}`;
      if (!hasKey(b, k)) out.push({ path: childPath, key: k, status: 'removed', valueA: stringify(a[k]), valueB: '' });
      else if (!hasKey(a, k)) out.push({ path: childPath, key: k, status: 'added', valueA: '', valueB: stringify(b[k]) });
      else diffJson(a[k], b[k], childPath, out, k);
    });
    return out;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    const count = Math.max(a.length, b.length);
    for (let i = 0; i < count; i++) {
      const childPath = `${path}[${i}]`;
      if (i >= b.length) out.push({ path: childPath, key, status: 'removed', valueA: stringify(a[i]), valueB: '' });
      else if (i >= a.length) out.push({ path: childPath, key, status: 'added', valueA: '', valueB: stringify(b[i]) });
      else diffJson(a[i], b[i], childPath, out, key);
    }
    return out;
  }
  if (stringify(a) !== stringify(b)) {
    out.push({ path, key, status: 'changed', valueA: stringify(a), valueB: stringify(b) });
  }
  return out;
};
