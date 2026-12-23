import { getRunKey } from './runKey';

describe('getRunKey', () => {
  it('S1/AC-1 keys an HTTP run by its requestUid', () => {
    expect(getRunKey({ type: 'request', requestUid: 'r1', itemUid: 'i1', timestamp: 5 })).toBe('r1');
  });

  it('S1/AC-1 falls back to item and timestamp for an entry without a requestUid', () => {
    expect(getRunKey({ type: 'request', itemUid: 'i1', timestamp: 5 })).toBe('i1:5');
  });
});
