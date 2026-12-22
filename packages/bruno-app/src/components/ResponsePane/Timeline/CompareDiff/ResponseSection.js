import DiffRow, { isChanged } from './DiffRow';

export const RESPONSE_GROUPS = ['response', 'responseHeader'];

const formatDelta = (name, valueA, valueB) => {
  const a = Number(valueA);
  const b = Number(valueB);
  if (valueA === '' || valueB === '' || Number.isNaN(a) || Number.isNaN(b)) return null;
  const diff = b - a;
  if (diff === 0) return null;
  const sign = diff > 0 ? '+' : '-';
  const magnitude = Math.abs(diff);
  if (name === 'duration') return `${sign}${magnitude} ms`;
  if (name === 'size') return `${sign}${(magnitude / 1024).toFixed(1)} KB`;
  return null;
};

const ResponseSection = ({ rows, swapped, onlyChanges }) => {
  const visible = rows.filter((row) => RESPONSE_GROUPS.includes(row.group) && (!onlyChanges || isChanged(row)));
  return (
    <section className="compare-section" data-testid="compare-response-section">
      <h3>Response</h3>
      {visible.length === 0 && <div className="compare-empty">No differences found</div>}
      {visible.map((row, index) => {
        const first = swapped ? row.valueB : row.valueA;
        const second = swapped ? row.valueA : row.valueB;
        return (
          <DiffRow
            key={`${row.group}-${row.name}-${index}`}
            row={row}
            swapped={swapped}
            delta={formatDelta(row.name, first, second)}
          />
        );
      })}
    </section>
  );
};

export default ResponseSection;
