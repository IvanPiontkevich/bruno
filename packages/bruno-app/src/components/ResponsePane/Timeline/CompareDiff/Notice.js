const messageFor = (notice) => {
  switch (notice.kind) {
    case 'largeBody':
      return `Response too large to compare in full (limit ${Math.round(notice.limit / (1024 * 1024))} MB): showing a text diff of the first part only, with no structural JSON diff.`;
    case 'failedRun':
      return `Run ${notice.side} failed before a response arrived: ${notice.message}`;
    case 'invalidJson':
      return `Run ${notice.side} body is declared as JSON but cannot be parsed: shown as a text diff.`;
    case 'diffLimited':
      return 'The line diff reached its edit limit: the changed lines are shown as removed and added without matching.';
    case 'deleted':
      return 'One of the selected runs is no longer available';
    default:
      return '';
  }
};

const Notice = ({ notices }) => {
  if (!notices || notices.length === 0) return null;
  return (
    <div className="compare-notices" data-testid="compare-notices">
      {notices.map((notice, index) => (
        <div key={`${notice.kind}-${index}`} className="compare-notice" role="status" data-testid={`compare-notice-${notice.kind}`}>
          {messageFor(notice)}
        </div>
      ))}
    </div>
  );
};

export default Notice;
