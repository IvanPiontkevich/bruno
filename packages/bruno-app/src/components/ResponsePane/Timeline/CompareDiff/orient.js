const SWAPPED_STATUS = { added: 'removed', removed: 'added' };

export const orientRow = (row, swapped) =>
  swapped
    ? { ...row, status: SWAPPED_STATUS[row.status] ?? row.status, valueA: row.valueB, valueB: row.valueA }
    : row;

export const formatRunLabel = (entry) => {
  const method = entry?.data?.request?.method || '';
  return `${method} ${new Date(entry.timestamp).toLocaleString()}`.trim();
};
