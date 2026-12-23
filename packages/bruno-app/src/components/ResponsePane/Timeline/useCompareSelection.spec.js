import { selectRun } from './useCompareSelection';
import { getSelectionState } from 'utils/compare/selection';

const run = (uid, requestUid = `${uid}-req`, itemUid = 'item-1') => ({ type: 'request', itemUid, requestUid, timestamp: uid });

describe('compare selection', () => {
  it('S1/AC-1 shows the third-selection notice and keeps the first two runs selected', () => {
    const a = run('a');
    const b = run('b');
    const c = run('c');
    const afterTwo = selectRun(selectRun([], a).selectedKeys, b);
    const afterThird = selectRun(afterTwo.selectedKeys, c);
    expect(afterThird.notice).toBe('third');
    expect(afterThird.selectedKeys).toEqual(['a-req', 'b-req']);
  });

  it('S1/AC-1 deselects a run that is clicked again', () => {
    const a = run('a');
    const result = selectRun(selectRun([], a).selectedKeys, a);
    expect(result.selectedKeys).toEqual([]);
    expect(result.notice).toBeNull();
  });

  it('S1/AC-1 enables Compare Runs only for two runs of the same request', () => {
    const sameA = run('a', 'r1', 'item-1');
    const sameB = run('b', 'r2', 'item-1');
    const other = run('c', 'r3', 'item-2');
    expect(getSelectionState([sameA, sameB])).toEqual({ canCompare: true, reason: null });
    expect(getSelectionState([sameA, other])).toEqual({ canCompare: false, reason: 'different' });
    expect(getSelectionState([sameA])).toEqual({ canCompare: false, reason: 'count' });
  });
});
