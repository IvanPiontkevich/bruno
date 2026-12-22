import styled from 'styled-components';

const StyledWrapper = styled.div`
  .compare-summary {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    padding-bottom: 10px;
    border-bottom: 1px solid ${(props) => props.theme.border.border1};
  }

  .compare-runs {
    display: grid;
    grid-template-columns: auto auto auto;
    gap: 12px;
    align-items: center;
  }

  .compare-controls {
    display: flex;
    gap: 16px;
    padding: 8px 0;
    flex-wrap: wrap;
  }

  .compare-section {
    margin-top: 12px;
    h3 {
      font-size: ${(props) => props.theme.font.size.md};
      font-weight: 600;
      margin-bottom: 4px;
    }
  }

  .compare-row {
    display: grid;
    grid-template-columns: minmax(120px, 1fr) minmax(0, 2fr) minmax(0, 2fr) auto auto;
    gap: 8px;
    padding: 3px 6px;
    font-size: ${(props) => props.theme.font.size.sm};
    font-family: monospace;
    word-break: break-all;
  }

  .compare-row[data-status='changed']:not([data-metric]) {
    background: ${(props) => props.theme.status?.warning?.background ?? 'rgba(239, 108, 0, 0.15)'};
  }

  .compare-row[data-status='added']:not([data-metric]) {
    background: ${(props) => props.theme.status?.success?.background ?? 'rgba(46, 125, 50, 0.15)'};
  }

  .compare-row[data-status='removed']:not([data-metric]) {
    background: ${(props) => props.theme.status?.danger?.background ?? 'rgba(198, 40, 40, 0.15)'};
  }

  .compare-row-status,
  .compare-row-delta {
    color: ${(props) => props.theme.colors?.text?.muted ?? props.theme.text};
  }

  .compare-body-line {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 8px;
    font-family: monospace;
    font-size: ${(props) => props.theme.font.size.sm};
    white-space: pre-wrap;
    word-break: break-all;
  }

  .compare-body-inline .compare-body-line {
    display: block;
  }

  .compare-body-cell {
    padding: 0 4px;
  }

  .is-added {
    background: ${(props) => props.theme.status?.success?.background ?? 'rgba(46, 125, 50, 0.15)'};
    color: ${(props) => props.theme.status?.success?.text ?? '#2e7d32'};
  }

  .is-removed {
    background: ${(props) => props.theme.status?.danger?.background ?? 'rgba(198, 40, 40, 0.15)'};
    color: ${(props) => props.theme.status?.danger?.text ?? '#c62828'};
  }

  .is-changed {
    background: ${(props) => props.theme.status?.warning?.background ?? 'rgba(239, 108, 0, 0.15)'};
    color: ${(props) => props.theme.status?.warning?.text ?? '#ef6c00'};
  }

  .compare-error,
  .compare-notice {
    padding: 6px 8px;
    margin: 4px 0;
    border-radius: ${(props) => props.theme.border.radius.base};
    background: ${(props) => props.theme.status?.warning?.background ?? 'rgba(239, 108, 0, 0.15)'};
  }
`;

export default StyledWrapper;
