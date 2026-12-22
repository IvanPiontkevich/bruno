import { compareEntries } from './compareEntries';

export const runCompareJob = ({ entryA, entryB, secrets }, post) => {
  post({ type: 'progress', stage: 'comparing' });
  try {
    const result = compareEntries(entryA, entryB, secrets);
    post({ type: 'result', result });
    return result;
  } catch {
    post({ type: 'error' });
    return null;
  }
};

if (typeof document === 'undefined' && typeof self !== 'undefined') {
  self.onmessage = (event) => runCompareJob(event.data, (message) => self.postMessage(message));
}
