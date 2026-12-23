import '@testing-library/jest-dom';
import { render } from '@testing-library/react';
import ResponseSection from './ResponseSection';
import BodyDiff from './BodyDiff';
import { compareEntries } from 'utils/compare/compareEntries';

const htmlRun = (data, contentType) => ({
  type: 'request',
  requestSent: { url: 'https://x.test/api', method: 'GET', headers: {} },
  response: { status: 200, headers: { 'content-type': contentType }, data, duration: 10, size: 10 }
});

describe('Compare ResponseSection', () => {
  it('A JSON body against an HTML body falls back to a text diff', () => {
    const result = compareEntries(
      htmlRun({ ok: true }, 'application/json'),
      htmlRun('<html><body>ok</body></html>', 'text/html')
    );
    const { getAllByTestId } = render(<ResponseSection rows={result.response} swapped={false} onlyChanges={false} />);
    const contentType = getAllByTestId('compare-row').find((row) => row.textContent.includes('content-type'));
    expect(contentType).toHaveAttribute('data-status', 'changed');
    const body = render(
      <BodyDiff
        requestRows={[]}
        responseRows={result.response.filter((row) => row.group === 'responseBody')}
        layout="side"
        swapped={false}
        onlyChanges={false}
        ignoreWhitespace={false}
      />
    );
    expect(body.getAllByTestId('compare-body-line').map((line) => line.textContent).join('\n')).toContain('<html><body>ok</body></html>');
  });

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
    expect(getByTestId('compare-row')).toHaveAttribute('data-status', 'changed');
    expect(getByTestId('compare-row-b')).toHaveTextContent('timeout');
  });

  it('S1/AC-5 shows a failed run error next to the response of run 2', () => {
    const rows = [
      { group: 'response', name: 'error', status: 'changed', valueA: '', valueB: 'timeout' },
      { group: 'response', name: 'status', status: 'added', valueA: '', valueB: '200' }
    ];
    const { getByTestId, getAllByTestId } = render(<ResponseSection rows={rows} swapped={false} onlyChanges={false} />);
    const section = getByTestId('compare-response-section');
    expect(section.querySelectorAll('[data-testid="compare-row"]')).toHaveLength(2);
    expect(getAllByTestId('compare-row-b').map((cell) => cell.textContent)).toEqual(['timeout', '200']);
    expect(getAllByTestId('compare-row')[0]).toHaveAttribute('data-status', 'changed');
  });

  it('S1/AC-5 labels a duration delta as a delta, not a change', () => {
    const rows = [{ group: 'response', name: 'duration', metric: true, status: 'changed', valueA: '100', valueB: '220' }];
    const { getByTestId, getByText } = render(<ResponseSection rows={rows} swapped={false} onlyChanges={false} />);
    expect(getByTestId('compare-row')).toHaveAttribute('data-metric', 'true');
    expect(getByText('delta')).toBeInTheDocument();
  });
});
