export const summaryText = (requestChanges, responseChanges, notCompared = false) => {
  if (requestChanges + responseChanges > 0) return `Request: ${requestChanges} changes, Response: ${responseChanges} changes`;
  return notCompared ? 'Body not compared' : 'No differences found';
};

const Summary = ({ requestChanges, responseChanges, notCompared, labelA, labelB, swapped, onSwap }) => {
  const leftName = swapped ? 'B' : 'A';
  const rightName = swapped ? 'A' : 'B';
  return (
    <div className="compare-summary">
      <div className="compare-summary-text" data-testid="compare-summary">
        {summaryText(requestChanges, responseChanges, notCompared)}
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
