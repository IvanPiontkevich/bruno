import { useEffect, useState } from 'react';
import { compareEntries } from 'utils/compare/compareEntries';
import { createDiffWorker } from 'utils/compare/createDiffWorker';

export const useCompareResult = (entryA, entryB, secrets) => {
  const [state, setState] = useState({ result: null, error: false });

  useEffect(() => {
    setState({ result: null, error: false });
    if (typeof Worker === 'undefined') {
      setState({ result: compareEntries(entryA, entryB, secrets), error: false });
      return undefined;
    }
    const worker = createDiffWorker();
    worker.onmessage = ({ data }) => {
      if (data.type === 'result') setState({ result: data.result, error: false });
      if (data.type === 'error') setState({ result: null, error: true });
    };
    worker.onerror = () => setState({ result: null, error: true });
    worker.postMessage({ entryA, entryB, secrets });
    return () => worker.terminate();
  }, [entryA, entryB, secrets]);

  return state;
};
