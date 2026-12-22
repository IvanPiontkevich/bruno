export const summaryText = (requestChanges, responseChanges) =>
  requestChanges + responseChanges === 0
    ? 'No differences found'
    : `Request: ${requestChanges} changes, Response: ${responseChanges} changes`;

const Summary = ({ requestChanges, responseChanges, labelA, labelB, swapped, onSwap }) => {
  const leftName = swapped ? 'B' : 'A';
  const rightName = swapped ? 'A' : 'B';
  return (
    <div className="compare-summary">
      <div className="compare-summary-text" data-testid="compare-summary">
        {summaryText(requestChanges, responseChanges)}
      </div>
      <div className="compare-runs">
        <span data-testid="compare-label-left">{leftName}: {swapped ? labelB : labelA}</span>
        <span data-testid="compare-label-right">{rightName}: {swapped ? labelA : labelB}</span>
        <button type="button" onClick={onSwap} data-testid="compare-swap">Swap A and B</button>
      </div>
    </div>
  );
};

export default Summary;
