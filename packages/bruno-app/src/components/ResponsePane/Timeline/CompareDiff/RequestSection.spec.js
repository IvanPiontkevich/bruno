import '@testing-library/jest-dom';
import { render } from '@testing-library/react';
import RequestSection from './RequestSection';
import { compareEntries } from 'utils/compare/compareEntries';

const run = (headers, url = 'https://x.test/api?page=1') => ({
  type: 'request',
  requestSent: { url, method: 'GET', headers: { Authorization: headers } },
  response: { status: 200, headers: {}, data: '' }
});

describe('Compare RequestSection', () => {
  it('S1/AC-2 counts a changed query parameter once and shows it as changed', () => {
    const result = compareEntries(
      { ...run('a'), requestSent: { url: 'https://x.test/api?page=1', method: 'GET', headers: {} } },
      { ...run('a'), requestSent: { url: 'https://x.test/api?page=2', method: 'GET', headers: {} } }
    );
    const { getAllByTestId, getByTestId } = render(<RequestSection rows={result.request} swapped={false} onlyChanges />);
    expect(getAllByTestId('compare-row')).toHaveLength(1);
    expect(getByTestId('compare-row')).toHaveAttribute('data-status', 'changed');
    expect(result.requestChanges).toBe(1);
    expect(result.request.find((row) => row.group === 'url')?.status).not.toBe('changed');
  });

  it('S1/AC-2 highlights a changed query parameter row and leaves the unchanged row unhighlighted', () => {
    const result = compareEntries(
      { ...run('a'), requestSent: { url: 'https://x.test/api?tag=a&page=1', method: 'GET', headers: {} } },
      { ...run('a'), requestSent: { url: 'https://x.test/api?tag=b&page=1', method: 'GET', headers: {} } }
    );
    const { getAllByTestId } = render(<RequestSection rows={result.request} swapped={false} onlyChanges={false} />);
    const tagRow = getAllByTestId('compare-row').find((row) => row.textContent.includes('tag'));
    const pageRow = getAllByTestId('compare-row').find((row) => row.textContent.includes('page'));
    expect(tagRow).toHaveAttribute('data-status', 'changed');
    expect(pageRow).not.toHaveAttribute('data-status', 'changed');
  });

  it('S1/AC-4 shows two different Authorization values as changed without their raw values in the DOM', () => {
    const result = compareEntries(run('Bearer secret-one'), run('Bearer secret-two'));
    const { getByTestId, container } = render(<RequestSection rows={result.request} swapped={false} onlyChanges />);
    expect(getByTestId('compare-row')).toHaveAttribute('data-status', 'changed');
    expect(container.textContent).not.toContain('secret-one');
    expect(container.textContent).not.toContain('secret-two');
  });

  it('S1/AC-2 shows a changed request method with both values', () => {
    const result = compareEntries(
      { ...run('a'), requestSent: { url: 'https://x.test/api?page=1', method: 'GET', headers: {} } },
      { ...run('a'), requestSent: { url: 'https://x.test/api?page=1', method: 'POST', headers: {} } }
    );
    const { getAllByTestId } = render(<RequestSection rows={result.request} swapped={false} onlyChanges={false} />);
    const methodRow = getAllByTestId('compare-row').find((row) => row.textContent.includes('method'));
    expect(methodRow).toHaveAttribute('data-status', 'changed');
    expect(methodRow.querySelector('[data-testid="compare-row-a"]')).toHaveTextContent('GET');
    expect(methodRow.querySelector('[data-testid="compare-row-b"]')).toHaveTextContent('POST');
  });

  it('A repeated query parameter is compared by its position among the same names', () => {
    const result = compareEntries(
      { ...run('a'), requestSent: { url: 'https://x.test/items?tag=a&tag=b', method: 'GET', headers: {} } },
      { ...run('a'), requestSent: { url: 'https://x.test/items?tag=b&tag=a', method: 'GET', headers: {} } }
    );
    const { getAllByTestId } = render(<RequestSection rows={result.request} swapped={false} onlyChanges={false} />);
    const tagRows = getAllByTestId('compare-row').filter((row) => row.textContent.includes('tag'));
    expect(tagRows).toHaveLength(2);
    tagRows.forEach((row) => expect(row).toHaveAttribute('data-status', 'changed'));
  });

  it('header names are compared case-insensitively and header values are not', () => {
    const withHeaders = (headers) => ({
      ...run('a'),
      requestSent: { url: 'https://x.test/api?page=1', method: 'GET', headers }
    });
    const result = compareEntries(
      withHeaders({ 'Content-Type': 'application/json', 'X-Mode': 'a' }),
      withHeaders({ 'content-type': 'application/json', 'X-Mode': 'A' })
    );
    const { getAllByTestId } = render(<RequestSection rows={result.request} swapped={false} onlyChanges={false} />);
    const rows = getAllByTestId('compare-row');
    const contentTypeRow = rows.find((row) => row.textContent.toLowerCase().includes('content-type'));
    const modeRow = rows.find((row) => row.textContent.toLowerCase().includes('x-mode'));
    expect(contentTypeRow).not.toHaveAttribute('data-status', 'changed');
    expect(modeRow).toHaveAttribute('data-status', 'changed');
  });

  it('S1/AC-2 swaps the A and B values when swapped', () => {
    const rows = [{ group: 'url', name: 'url', status: 'changed', valueA: 'a', valueB: 'b' }];
    const { getByTestId } = render(<RequestSection rows={rows} swapped onlyChanges={false} />);
    expect(getByTestId('compare-row-a')).toHaveTextContent('b');
    expect(getByTestId('compare-row-b')).toHaveTextContent('a');
  });

  it('S1/AC-2 shows a no-difference message when nothing changed', () => {
    const { getByText } = render(<RequestSection rows={[]} swapped={false} onlyChanges={false} />);
    expect(getByText('No differences found')).toBeInTheDocument();
  });

  it('S1/AC-4 shows a masked query parameter in the URL without its raw value', () => {
    const withKey = (key) => ({
      ...run('a'),
      requestSent: { url: `http://localhost:8081/items?api_key=${key}`, method: 'GET', headers: {} }
    });
    const result = compareEntries(withKey('key-one'), withKey('key-two'));
    const { getAllByTestId, container } = render(<RequestSection rows={result.request} swapped={false} onlyChanges={false} />);
    const keyRow = getAllByTestId('compare-row').find((row) => row.textContent.includes('api_key'));
    expect(keyRow).toHaveAttribute('data-status', 'changed');
    expect(keyRow.textContent).toContain('<redacted>');
    expect(container.textContent).not.toContain('key-one');
    expect(container.textContent).not.toContain('key-two');
  });
});
