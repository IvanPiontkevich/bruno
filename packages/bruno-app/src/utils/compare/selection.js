export const isHttpRun = (entry) => entry?.type === 'request';

export const isSameRequest = (a, b) => Boolean(a && b) && a.itemUid === b.itemUid;

export const getSelectionState = (selected) => {
  if (selected.length > 2) return { canCompare: false, reason: 'third' };
  if (selected.length !== 2 || !selected.every(isHttpRun)) return { canCompare: false, reason: 'count' };
  if (!isSameRequest(selected[0], selected[1])) return { canCompare: false, reason: 'different' };
  return { canCompare: true, reason: null };
};

export const orderByTime = (a, b) => (new Date(a.timestamp) <= new Date(b.timestamp) ? [a, b] : [b, a]);
