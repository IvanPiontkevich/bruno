const ChangeNavigation = ({ count, position, onPrev, onNext }) => (
  <div className="compare-change-nav">
    <button type="button" onClick={onPrev} disabled={count === 0} data-testid="compare-prev-change">
      Previous change
    </button>
    <span data-testid="compare-change-position">{count === 0 ? '0 changes' : `${position + 1} of ${count}`}</span>
    <button type="button" onClick={onNext} disabled={count === 0} data-testid="compare-next-change">
      Next change
    </button>
    <span className="compare-change-keys">n / p</span>
  </div>
);

export default ChangeNavigation;
