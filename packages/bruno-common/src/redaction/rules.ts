export const REDACTED_VALUE = '<redacted>';

export const SENSITIVE_NAME_PATTERNS: RegExp[] = [
  /^authorization$/i,
  /^proxy-authorization$/i,
  /^cookie$/i,
  /^set-cookie$/i,
  /^x-api-key$/i,
  /^x-auth-token$/i,
  /^x-access-token$/i,
  /^x-csrf-token$/i,
  /api[_-]?key/i,
  /token/i,
  /access[_-]?token/i,
  /auth[_-]?token/i,
  /secret/i,
  /password/i
];

export const isSensitiveName = (name?: string | null): boolean => {
  if (!name) return false;
  return SENSITIVE_NAME_PATTERNS.some((re) => re.test(name));
};

export const maskValue = (name: string | null | undefined, value: string): string =>
  isSensitiveName(name) ? REDACTED_VALUE : value;
