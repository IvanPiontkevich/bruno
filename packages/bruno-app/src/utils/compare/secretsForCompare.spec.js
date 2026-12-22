import { getCompareSecrets } from './secretsForCompare';

const collection = (extra) => ({
  globalEnvironmentVariables: { token: 'abcdef123456' },
  globalEnvSecrets: ['token'],
  environments: [],
  items: [],
  ...extra
});

describe('Compare secrets', () => {
  it('S1/AC-4 gives the same secret values for a collection changed in unrelated parts', () => {
    const before = getCompareSecrets(collection({}));
    const after = getCompareSecrets(collection({ items: [{ name: 'renamed' }], pathname: '/x' }));
    expect(after).toEqual(before);
    expect(before).toContain('abcdef123456');
  });
});
