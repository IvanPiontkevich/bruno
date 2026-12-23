export const getRunKey = (entry) => {
  if (entry?.type === 'request' && entry.requestUid) return entry.requestUid;
  return `${entry?.itemUid}:${entry?.timestamp}`;
};
