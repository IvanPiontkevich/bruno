import { compareEntries } from './compareEntries';

export const runCompareJob = ({ entryA, entryB, secrets }, post) => {
  post({ type: 'progress', stage: 'comparing' });
  const result = compareEntries(entryA, entryB, secrets);
  post({ type: 'result', result });
  return result;
};

if (typeof document === 'undefined' && typeof self !== 'undefined') {
  self.onmessage = (event) => runCompareJob(event.data, (message) => self.postMessage(message));
}
