import { useEffect, useState } from 'react';
import { compareEntries } from 'utils/compare/compareEntries';
import { createDiffWorker } from 'utils/compare/createDiffWorker';

export const useCompareResult = (entryA, entryB, secrets) => {
  const [state, setState] = useState({ result: null });

  useEffect(() => {
    setState({ result: null });
    if (typeof Worker === 'undefined') {
      setState({ result: compareEntries(entryA, entryB, secrets) });
      return undefined;
    }
    const worker = createDiffWorker();
    worker.onmessage = ({ data }) => {
      if (data.type === 'result') setState({ result: data.result });
    };
    worker.postMessage({ entryA, entryB, secrets });
    return () => worker.terminate();
  }, [entryA, entryB, secrets]);

  return state.result;
};
