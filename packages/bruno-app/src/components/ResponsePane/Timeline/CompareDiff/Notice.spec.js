import '@testing-library/jest-dom';
import { render } from '@testing-library/react';
import Notice from './Notice';

describe('Compare Notice', () => {
  it('S1/AC-6 names the limit when a body is too large for a structural diff', () => {
    const { getByTestId } = render(<Notice notices={[{ kind: 'largeBody', limit: 5 * 1024 * 1024 }]} />);
    expect(getByTestId('compare-notice-largeBody')).toHaveTextContent('limit 5 MB');
  });

  it('S1/AC-5 reports a failed run, a deleted entry and invalid JSON', () => {
    const { getByTestId } = render(
      <Notice
        notices={[
          { kind: 'failedRun', side: 'B', message: 'timeout' },
          { kind: 'deleted' },
          { kind: 'invalidJson', side: 'A' }
        ]}
      />
    );
    expect(getByTestId('compare-notice-failedRun')).toHaveTextContent('Run B failed before a response arrived: timeout');
    expect(getByTestId('compare-notice-deleted')).toHaveTextContent('no longer available');
    expect(getByTestId('compare-notice-invalidJson')).toHaveTextContent('Run A body is declared as JSON');
  });

  it('renders nothing without notices', () => {
    const { container } = render(<Notice notices={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
