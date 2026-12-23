import { getEnvironmentVariables, getEnvironmentVariablesMasked } from 'utils/collections/index';
import { collectSecretValues } from './mask';

export const getCompareSecrets = (collection) => {
  const variables = { ...collection?.globalEnvironmentVariables, ...getEnvironmentVariables(collection) };
  const secretNames = [...new Set([...(collection?.globalEnvSecrets || []), ...getEnvironmentVariablesMasked(collection)])];
  return collectSecretValues(variables, secretNames).filter((value) => value !== '');
};
