import { ThemeProvider } from 'styled-components';
import '@testing-library/jest-dom';
import { render, fireEvent } from '@testing-library/react';
import CompareDiff from './index';

jest.mock('utils/compare/createDiffWorker', () => ({
  createDiffWorker: () => ({ postMessage: () => {}, terminate: () => {} })
}));

const theme = {
  text: '#343434',
  textLink: '#546de5',
  primary: { solid: '#546de5' },
  font: { size: { xs: '0.6875rem', sm: '0.75rem', base: '0.8125rem', md: '0.875rem' } },
  border: { radius: { sm: '2px', base: '3px', md: '4px', lg: '6px' }, border0: '#efefef', border1: '#efefef', border2: '#cccccc' },
  input: { bg: '#ffffff', border: '#cccccc', focusBorder: '#8b8b8b' },
  modal: { title: { color: '#343434', bg: '#f8f8f8' }, body: { bg: '#ffffff', color: '#343434' }, backdrop: { opacity: 0.5 } },
  button2: { color: { primary: { bg: '#546de5', text: '#ffffff', border: '#546de5' }, secondary: { bg: '#f1f1f1', text: '#343434', border: '#cccccc' } } }
};

const run = (timestamp, body) => ({
  type: 'request',
  timestamp,
  data: { request: { method: 'GET' } },
  requestSent: { url: 'https://x.test/api', method: 'GET', headers: {} },
  response: { status: 200, headers: { 'content-type': 'application/json' }, data: body, duration: 10, size: 10 }
});

describe('Compare CompareDiff modal', () => {
  it('S1/AC-2 shows the summary with the change counts', () => {
    const { getByTestId } = render(
      <ThemeProvider theme={theme}><CompareDiff entryA={run(1, '{"a":1}')} entryB={run(2, '{"a":2}')} onClose={() => {}} /></ThemeProvider>
    );
    expect(getByTestId('compare-summary')).toHaveTextContent('Request: 0 changes, Response: 1 changes');
  });

  it('S1/AC-2 shows No differences found for identical runs', () => {
    const { getByTestId } = render(
      <ThemeProvider theme={theme}><CompareDiff entryA={run(1, 'same')} entryB={run(2, 'same')} onClose={() => {}} /></ThemeProvider>
    );
    expect(getByTestId('compare-summary')).toHaveTextContent('No differences found');
    expect(getByTestId('compare-label-left').textContent.startsWith('A:')).toBe(true);
    expect(getByTestId('compare-label-right').textContent.startsWith('B:')).toBe(true);
  });

  it('S1/AC-2 swaps the A and B labels', () => {
    const { getByTestId } = render(
      <ThemeProvider theme={theme}><CompareDiff entryA={run(1, 'x')} entryB={run(2, 'y')} onClose={() => {}} /></ThemeProvider>
    );
    const left = getByTestId('compare-label-left').textContent;
    const summaryBefore = getByTestId('compare-summary').textContent;
    fireEvent.click(getByTestId('compare-swap'));
    expect(getByTestId('compare-label-left').textContent).not.toBe(left);
    expect(getByTestId('compare-label-left').textContent.startsWith('B:')).toBe(true);
    expect(getByTestId('compare-label-right').textContent.startsWith('A:')).toBe(true);
    expect(getByTestId('compare-summary').textContent).toBe(summaryBefore);
  });

  it('S1/AC-4 masks a secret value in a body', () => {
    const { container } = render(
      <ThemeProvider theme={theme}><CompareDiff entryA={run(1, '{"a":"s3cret"}')} entryB={run(2, '{"a":"other"}')} secrets={['s3cret']} onClose={() => {}} /></ThemeProvider>
    );
    expect(container.textContent).not.toContain('s3cret');
    expect(container.textContent).toContain('<redacted>');
  });

  it('S1/AC-6 shows a progress indicator until the comparison is done', () => {
    global.Worker = function Worker() {};
    const { getByTestId, queryByTestId } = render(
      <ThemeProvider theme={theme}><CompareDiff entryA={run(1, 'x')} entryB={run(2, 'y')} onClose={() => {}} /></ThemeProvider>
    );
    expect(getByTestId('compare-progress')).toBeInTheDocument();
    expect(queryByTestId('compare-summary')).toBeNull();
    delete global.Worker;
  });

  it('S1/AC-6 shows the summary when the comparison is done', async () => {
    const { findByTestId, queryByTestId } = render(
      <ThemeProvider theme={theme}><CompareDiff entryA={run(1, 'x')} entryB={run(2, 'y')} onClose={() => {}} /></ThemeProvider>
    );
    expect(await findByTestId('compare-summary')).toBeInTheDocument();
    expect(queryByTestId('compare-progress')).toBeNull();
  });

  it('Inline layout, Show only changes and Ignore whitespace can be set in the Diff view', () => {
    const textRun = (timestamp, body) => ({
      ...run(timestamp, body),
      response: { status: 200, headers: { 'content-type': 'text/plain' }, data: body, duration: 10, size: 10 }
    });
    const { container, getByLabelText } = render(
      <ThemeProvider theme={theme}><CompareDiff entryA={textRun(1, 'keep\nold  line\nend')} entryB={textRun(2, 'keep\nold line\nend')} onClose={() => {}} /></ThemeProvider>
    );
    fireEvent.click(getByLabelText('Inline'));
    expect(container.querySelector('.compare-body-inline')).not.toBeNull();
    expect(container.textContent).toContain('keep');
    fireEvent.click(getByLabelText('Show only changes'));
    expect(container.textContent).not.toContain('keep');
    expect(container.querySelectorAll('.is-removed, .is-added')).toHaveLength(2);
    fireEvent.click(getByLabelText('Ignore whitespace'));
    expect(container.querySelectorAll('.is-removed, .is-added')).toHaveLength(0);
  });
});
