import { maskSecretValues } from './value';
import { REDACTED_VALUE } from './rules';

describe('redaction value', () => {
  it('S1/AC-4 masks every occurrence of a secret value', () => {
    expect(maskSecretValues('token=sup3rsecret and sup3rsecret', ['sup3rsecret'])).toBe(`token=${REDACTED_VALUE} and ${REDACTED_VALUE}`);
  });

  it('S1/AC-4 does not value-mask an empty or under-4-character secret', () => {
    expect(maskSecretValues('abc  ', ['', '   ', 'abc'])).toBe('abc  ');
  });

  it('S1/AC-4 counts the length after trimming', () => {
    expect(maskSecretValues('ab cd', ['  ab  '])).toBe('ab cd');
    expect(maskSecretValues('wxyz', ['  wxyz '])).toBe(REDACTED_VALUE);
  });

  it('S1/AC-4 treats regex characters in a secret literally', () => {
    expect(maskSecretValues('a.b*c and abbbc', ['a.b*c'])).toBe(`${REDACTED_VALUE} and abbbc`);
  });
});
