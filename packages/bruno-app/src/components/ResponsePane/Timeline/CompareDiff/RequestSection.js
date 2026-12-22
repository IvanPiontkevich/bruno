import DiffRow, { isChanged } from './DiffRow';

export const REQUEST_GROUPS = ['request', 'url', 'query', 'header'];

const RequestSection = ({ rows, swapped, onlyChanges }) => {
  const visible = rows.filter((row) => REQUEST_GROUPS.includes(row.group) && (!onlyChanges || isChanged(row)));
  return (
    <section className="compare-section" data-testid="compare-request-section">
      <h3>Request</h3>
      {visible.length === 0 && <div className="compare-empty">No differences found</div>}
      {visible.map((row, index) => (
        <DiffRow key={`${row.group}-${row.name}-${index}`} row={row} swapped={swapped} />
      ))}
    </section>
  );
};

export default RequestSection;
