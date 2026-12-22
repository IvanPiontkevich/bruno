import { orientRow } from './orient';

const STATUS_LABEL = {
  'same': 'same',
  'changed': 'changed',
  'added': 'added',
  'removed': 'removed',
  'not compared': 'not compared'
};

export const isChanged = (row) => row.status !== 'same';

const DiffRow = ({ row, swapped, delta = null }) => {
  const oriented = orientRow(row, swapped);
  return (
    <div className="compare-row" data-testid="compare-row" data-status={oriented.status} data-metric={row.metric ? 'true' : undefined}>
      <span className="compare-row-name">{oriented.name}</span>
      <span className="compare-row-a" data-testid="compare-row-a">{oriented.valueA}</span>
      <span className="compare-row-b" data-testid="compare-row-b">{oriented.valueB}</span>
      <span className="compare-row-status">{row.metric && oriented.status === 'changed' ? 'delta' : STATUS_LABEL[oriented.status] ?? oriented.status}</span>
      {delta && <span className="compare-row-delta" data-testid="compare-row-delta">{delta}</span>}
    </div>
  );
};

export default DiffRow;
