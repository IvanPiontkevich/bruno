import { getSelectionState } from './selection';

const run = (itemUid, timestamp) => ({ type: 'request', itemUid, requestUid: `r${timestamp}`, timestamp });

describe('getSelectionState', () => {
  it('S1/AC-1 enables Compare Runs for exactly two runs of the same request', () => {
    expect(getSelectionState([run('i1', 1), run('i1', 2)])).toEqual({ canCompare: true, reason: null });
  });

  it('S1/AC-1 disables Compare Runs for one run or none', () => {
    expect(getSelectionState([run('i1', 1)])).toEqual({ canCompare: false, reason: 'count' });
    expect(getSelectionState([])).toEqual({ canCompare: false, reason: 'count' });
  });

  it('S1/AC-1 blocks a third selection', () => {
    expect(getSelectionState([run('i1', 1), run('i1', 2), run('i1', 3)])).toEqual({ canCompare: false, reason: 'third' });
  });

  it('S1/AC-1 blocks two runs of different requests', () => {
    expect(getSelectionState([run('i1', 1), run('i2', 2)])).toEqual({ canCompare: false, reason: 'different' });
  });

  it('S1/AC-5 allows a cancelled run that has an item and timestamp', () => {
    const cancelled = { type: 'request', itemUid: 'i1', timestamp: 9, data: { response: { error: 'cancelled' } } };
    expect(getSelectionState([cancelled, run('i1', 2)]).canCompare).toBe(true);
  });
});
