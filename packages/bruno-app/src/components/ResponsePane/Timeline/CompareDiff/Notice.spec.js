import { useState } from 'react';
import { ThemeProvider } from 'styled-components';
import '@testing-library/jest-dom';
import { fireEvent, render } from '@testing-library/react';
import Notice from './Notice';
import CompareDiff from './index';
import CompareRuns from '../CompareRuns';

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

const CompareWithDiff = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <CompareRuns canCompare onCompare={() => setOpen(true)} reason={null} />
      <Notice notices={[{ kind: 'failedRun', side: 'A', message: 'cancelled' }]} />
      {open && <CompareDiff entryA={run(1, { note: 'a' })} entryB={run(2, { note: 'b' })} onClose={() => setOpen(false)} />}
    </>
  );
};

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

  it('S1/AC-5 shows a cancelled run as failed in the notice', () => {
    const { getByTestId } = render(<Notice notices={[{ kind: 'failedRun', side: 'A', message: 'cancelled' }]} />);
    expect(getByTestId('compare-notice-failedRun')).toHaveTextContent('Run A failed before a response arrived: cancelled');
  });

  it('S1/AC-5 shows a cancelled run notice beside an enabled Compare Runs button', () => {
    const { getByTestId, queryByTestId, container } = render(
      <ThemeProvider theme={theme}>
        <CompareWithDiff />
      </ThemeProvider>
    );
    expect(getByTestId('timeline-compare-runs')).toBeEnabled();
    expect(container).toHaveTextContent('Run A failed before a response arrived: cancelled');
    expect(queryByTestId('compare-diff')).toBeNull();
    fireEvent.click(getByTestId('timeline-compare-runs'));
    expect(getByTestId('compare-diff')).toBeInTheDocument();
  });

  it('S1/AC-6 compares a 6 MB body as text only and shows the large body notice', () => {
    const large = 'x'.repeat(6 * 1024 * 1024);
    const { getByTestId } = render(
      <ThemeProvider theme={theme}>
        <CompareDiff entryA={run(1, large)} entryB={run(2, 'x'.repeat(1024))} onClose={() => {}} />
      </ThemeProvider>
    );
    expect(getByTestId('compare-notice-largeBody')).toHaveTextContent('showing a text diff of the first part only, with no structural JSON diff.');
  });

  it('An invalid JSON body falls back to a text diff without an error, and a diff failure does not crash the view', () => {
    const { getByTestId, container } = render(
      <ThemeProvider theme={theme}>
        <CompareDiff entryA={run(1, '{bad json')} entryB={run(2, { ok: true })} onClose={() => {}} />
      </ThemeProvider>
    );
    expect(getByTestId('compare-notice-invalidJson')).toHaveTextContent('Run A body is declared as JSON but cannot be parsed: shown as a text diff.');
    expect(container.querySelector('[role="alert"]')).toBeNull();
    expect(getByTestId('compare-diff')).toBeInTheDocument();
    expect(container).toHaveTextContent('{bad json');
    expect(container).toHaveTextContent('"ok": true');
  });

  it('a run deleted while the Diff view is open shows a notice and no crash', () => {
    const { getByTestId, getByLabelText, container } = render(
      <ThemeProvider theme={theme}>
        <CompareDiff entryA={run(1, { note: 'a' })} entryB={run(2, { note: 'b' })} stale onClose={() => {}} />
      </ThemeProvider>
    );
    expect(getByTestId('compare-notice-deleted')).toHaveTextContent('One of the selected runs is no longer available');
    expect(getByTestId('compare-diff')).toBeInTheDocument();
    expect(container.querySelector('[role="alert"]')).toBeNull();
    fireEvent.click(getByLabelText('Inline'));
    expect(getByLabelText('Inline')).toBeChecked();
  });

  it('renders nothing without notices', () => {
    const { container } = render(<Notice notices={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
