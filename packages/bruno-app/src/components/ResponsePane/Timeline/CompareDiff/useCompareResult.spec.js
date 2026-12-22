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
    expect(result.current).toBeNull();
    const [worker] = mockWorkers;
    expect(worker.postMessage).toHaveBeenCalledWith({ entryA, entryB, secrets });

    act(() => worker.onmessage({ data: { type: 'progress', stage: 'comparing' } }));
    expect(result.current).toBeNull();

    act(() => worker.onmessage({ data: { type: 'result', result: { request: [], response: [] } } }));
    expect(result.current).toEqual({ request: [], response: [] });

    unmount();
    expect(worker.terminate).toHaveBeenCalled();
  });
});
