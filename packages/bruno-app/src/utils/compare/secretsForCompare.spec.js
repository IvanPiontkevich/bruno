import { getCompareSecrets } from './secretsForCompare';

const collection = {
  activeEnvironmentUid: 'env1',
  environments: [
    {
      uid: 'env1',
      variables: [
        { name: 'token', value: 'tok-123', enabled: true, secret: true },
        { name: 'host', value: 'example.test', enabled: true, secret: false },
        { name: 'disabled', value: 'off-value', enabled: false, secret: true }
      ]
    }
  ]
};

describe('getCompareSecrets', () => {
  it('S1/AC-4 returns the values of the enabled secret variables of the active environment', () => {
    expect(getCompareSecrets(collection)).toEqual(['tok-123']);
  });

  it('S1/AC-4 returns the value of a secret global variable', () => {
    const withGlobal = {
      ...collection,
      globalEnvironmentVariables: { gsecret: 'glob-456' },
      globalEnvSecrets: ['gsecret']
    };
    expect(getCompareSecrets(withGlobal)).toEqual(['glob-456', 'tok-123']);
  });

  it('S1/AC-4 returns no values without a collection', () => {
    expect(getCompareSecrets(undefined)).toEqual([]);
  });
});

describe('getCompareSecrets stability', () => {
  it('S1/AC-4 gives the same secret values when unrelated parts of the collection change', () => {
    const before = getCompareSecrets(collection);
    const after = getCompareSecrets({ ...collection, items: [{ name: 'renamed' }], pathname: '/x' });
    expect(after).toEqual(before);
  });
});
