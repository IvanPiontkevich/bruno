import StyledWrapper from './StyledWrapper';

export const SELECTION_HINT = 'Select exactly two runs to compare';

const NOTICES = {
  third: 'Only two runs can be selected. Deselect one to choose another.',
  different: 'Only runs of the same request can be compared.'
};

const CompareRuns = ({ canCompare, reason, onCompare }) => (
  <StyledWrapper className="timeline-compare-bar">
    <button
      type="button"
      className="timeline-compare-button"
      disabled={!canCompare}
      title={canCompare ? undefined : SELECTION_HINT}
      onClick={onCompare}
      data-testid="timeline-compare-runs"
    >
      Compare Runs
    </button>
    {NOTICES[reason] && (
      <span className="timeline-compare-notice" role="status" data-testid="timeline-compare-notice">
        {NOTICES[reason]}
      </span>
    )}
  </StyledWrapper>
);

export default CompareRuns;
