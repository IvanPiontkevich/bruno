import '@testing-library/jest-dom';
import { render } from '@testing-library/react';
import ResponseSection from './ResponseSection';

describe('Compare ResponseSection', () => {
  it('S1/AC-2 shows the duration delta in milliseconds', () => {
    const rows = [{ group: 'response', name: 'duration', status: 'changed', valueA: '100', valueB: '220' }];
    const { getByText } = render(<ResponseSection rows={rows} swapped={false} onlyChanges={false} />);
    expect(getByText('+120 ms')).toBeInTheDocument();
  });

  it('S1/AC-2 shows the size delta in kilobytes', () => {
    const rows = [{ group: 'response', name: 'size', status: 'changed', valueA: '4096', valueB: '1638' }];
    const { getByText } = render(<ResponseSection rows={rows} swapped={false} onlyChanges={false} />);
    expect(getByText('-2.4 KB')).toBeInTheDocument();
  });

  it('S1/AC-5 lists a failed run error as changed in the response section', () => {
    const rows = [{ group: 'response', name: 'error', status: 'changed', valueA: '', valueB: 'timeout' }];
    const { getByTestId } = render(<ResponseSection rows={rows} swapped={false} onlyChanges />);
    expect(getByTestId('compare-row-b')).toHaveTextContent('timeout');
  });
});
