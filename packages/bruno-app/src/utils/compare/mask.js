import { isSensitiveName, maskSecretValues, REDACTED_VALUE } from '@usebruno/common';

const KEY_VALUE = /(?<![A-Za-z0-9_.-])("?)([A-Za-z0-9_.-]+)\1(\s*:\s*|=)("(?:[^"\\\r\n]|\\.)*"?|[^"\r\n&,;}\]]*)/g;

export const maskTextLine = (line, secrets = []) => {
  const keyMasked = line.replace(KEY_VALUE, (match, quote, key, separator, value) => {
    if (!isSensitiveName(key)) return match;
    const replacement = value.startsWith('"') ? `"${REDACTED_VALUE}"` : REDACTED_VALUE;
    return `${quote}${key}${quote}${separator}${replacement}`;
  });
  return maskSecretValues(keyMasked, secrets);
};

export const redactTree = (value) => {
  if (Array.isArray(value)) return value.map(redactTree);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, child]) => [key, isSensitiveName(key) ? REDACTED_VALUE : redactTree(child)])
    );
  }
  return value;
};

const maskScalar = (value, name, secrets) => {
  if (value === undefined || value === null || value === '') return value ?? '';
  if (name && isSensitiveName(name)) return REDACTED_VALUE;
  return maskSecretValues(String(value), secrets);
};

export const maskRow = (row, secrets = []) => {
  if (row.kind === 'text') {
    const mask = (text) => (row.keyMask ? maskTextLine(text, secrets) : maskSecretValues(text, secrets));
    return { ...row, valueA: mask(row.valueA), valueB: mask(row.valueB) };
  }
  return {
    ...row,
    valueA: maskScalar(row.valueA, row.maskName, secrets),
    valueB: maskScalar(row.valueB, row.maskName, secrets)
  };
};

export const collectSecretValues = (variablesMap, secretNames) =>
  (secretNames || []).map((name) => variablesMap?.[name]).filter((value) => value !== undefined && value !== null).map(String);
