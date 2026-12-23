import styled from 'styled-components';

const StyledWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 0;

  .timeline-compare-button {
    padding: 0.25rem 0.75rem;
    border-radius: 4px;
    border: 1px solid currentColor;
    cursor: pointer;
  }

  .timeline-compare-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .timeline-compare-notice {
    font-size: 0.75rem;
    opacity: 0.8;
  }
`;

export default StyledWrapper;
