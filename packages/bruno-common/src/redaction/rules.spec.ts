import { isSensitiveName, maskValue, REDACTED_VALUE } from './rules';

describe('redaction rules', () => {
  it('S1/AC-4 flags header, query and body key names that carry credentials', () => {
    ['Authorization', 'Proxy-Authorization', 'Cookie', 'X-API-Key', 'api_key', 'access_token', 'refresh_token', 'client_secret', 'password'].forEach((name) => {
      expect(isSensitiveName(name)).toBe(true);
    });
  });

  it('S1/AC-4 leaves ordinary names alone', () => {
    ['Content-Type', 'Accept', 'page', 'name', ''].forEach((name) => {
      expect(isSensitiveName(name)).toBe(false);
    });
    expect(isSensitiveName(undefined)).toBe(false);
    expect(isSensitiveName(null)).toBe(false);
  });

  it('S1/AC-4 masks the value of a sensitive name and keeps the rest', () => {
    expect(maskValue('Authorization', 'Bearer abc')).toBe(REDACTED_VALUE);
    expect(maskValue('Accept', 'application/json')).toBe('application/json');
  });
});
