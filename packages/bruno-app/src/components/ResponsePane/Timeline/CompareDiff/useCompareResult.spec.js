import { renderHook, act } from '@testing-library/react';
import { useCompareResult } from './useCompareResult';

const mockWorkers = [];

jest.mock('utils/compare/createDiffWorker', () => ({
  createDiffWorker: () => {
    const worker = { postMessage: jest.fn(), terminate: jest.fn() };
    mockWorkers.push(worker);
    return worker;
  }
}));

const entryA = { type: 'request', timestamp: 1 };
const entryB = { type: 'request', timestamp: 2 };
const secrets = ['s3cret'];

describe('useCompareResult', () => {
  const originalWorker = global.Worker;

  beforeEach(() => {
    mockWorkers.length = 0;
    global.Worker = function Worker() {};
  });

  afterEach(() => {
    global.Worker = originalWorker;
  });

  it('S1/AC-6 runs the comparison in a worker and returns no result until the worker sends one', () => {
    const { result, unmount } = renderHook(() => useCompareResult(entryA, entryB, secrets));
    expect(result.current.result).toBeNull();
    const [worker] = mockWorkers;
    expect(worker.postMessage).toHaveBeenCalledWith({ entryA, entryB, secrets });

    act(() => worker.onmessage({ data: { type: 'progress', stage: 'comparing' } }));
    expect(result.current.result).toBeNull();

    act(() => worker.onmessage({ data: { type: 'result', result: { request: [], response: [] } } }));
    expect(result.current.result).toEqual({ request: [], response: [] });

    unmount();
    expect(worker.terminate).toHaveBeenCalled();
  });

  it('S1/AC-6 reports an error state when the worker fails', () => {
    const { result } = renderHook(() => useCompareResult(entryA, entryB, secrets));
    const [worker] = mockWorkers;
    act(() => worker.onerror(new Error('boom')));
    expect(result.current).toEqual({ result: null, error: true });
  });
});
