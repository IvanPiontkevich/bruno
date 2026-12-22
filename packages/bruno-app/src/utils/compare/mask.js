import { isSensitiveName, maskSecretValues, REDACTED_VALUE } from '@usebruno/common';

export const hashString = (value) => {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
};

const PLACEHOLDER_PATTERN = /«r:([0-9a-f]{8})»/g;

export const placeholderFor = (raw) => `«r:${hashString(raw)}»`;

export const showPlaceholders = (text) => text.replace(PLACEHOLDER_PATTERN, REDACTED_VALUE);

export const protectTree = (value, sensitive = false) => {
  if (sensitive) return placeholderFor(JSON.stringify(value));
  if (Array.isArray(value)) return value.map((item) => protectTree(item));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, protectTree(child, isSensitiveName(key))]));
  }
  return value;
};

const endOfString = (text, from) => {
  for (let i = from; i < text.length; i++) {
    if (text[i] === '\\') i++;
    else if (text[i] === '"') return i;
  }
  return text.length;
};

const endOfBracket = (text, from) => {
  let depth = 0;
  for (let i = from; i < text.length; i++) {
    const char = text[i];
    if (char === '"') i = endOfString(text, i + 1);
    else if (char === '[' || char === '{') depth++;
    else if (char === ']' || char === '}') {
      depth--;
      if (depth === 0) return i + 1;
    }
  }
  return text.length;
};

const endOfScalar = (text, from) => {
  let i = from;
  while (i < text.length && !/[,}\]\r\n]/.test(text[i])) i++;
  return i;
};

const SENSITIVE_KEY_IN_TEXT = /"([^"\\\r\n]+)"(\s*:\s*)/g;

export const protectText = (text) => {
  let out = '';
  let pos = 0;
  SENSITIVE_KEY_IN_TEXT.lastIndex = 0;
  let match;
  while ((match = SENSITIVE_KEY_IN_TEXT.exec(text))) {
    if (match.index < pos || !isSensitiveName(match[1])) continue;
    const start = match.index + match[0].length;
    const first = text[start];
    if (first === '"') {
      const contentEnd = endOfString(text, start + 1);
      out += text.slice(pos, start + 1) + placeholderFor(text.slice(start + 1, contentEnd));
      pos = contentEnd;
    } else if (first === '[' || first === '{') {
      const end = endOfBracket(text, start);
      out += text.slice(pos, start) + placeholderFor(text.slice(start, end));
      pos = end;
    } else {
      const end = endOfScalar(text, start);
      const value = text.slice(start, end).trimEnd();
      out += text.slice(pos, start) + placeholderFor(value);
      pos = start + value.length;
    }
  }
  return out + text.slice(pos);
};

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
  return maskSecretValues(showPlaceholders(String(value)), secrets);
};

export const maskRow = (row, secrets = []) => {
  if (row.kind === 'text') {
    const mask = (text) => {
      const shown = showPlaceholders(String(text ?? ''));
      return row.keyMask ? maskTextLine(shown, secrets) : maskSecretValues(shown, secrets);
    };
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
