import { ThemeProvider } from 'styled-components';
import '@testing-library/jest-dom';
import { render } from '@testing-library/react';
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

describe('Compare Redaction', () => {
  it('S1/AC-4 shows a secret shorter than four characters without value masking', () => {
    const { container } = render(
      <ThemeProvider theme={theme}><CompareDiff entryA={run(1, '{"note":"abc"}')} entryB={run(2, '{"note":"xyz"}')} secrets={['abc']} onClose={() => {}} /></ThemeProvider>
    );
    expect(container.textContent).toContain('abc');
    expect(container.textContent).not.toContain('<redacted>');
  });

  it('S1/AC-4 shows a secret changed since the run without value masking', () => {
    const { container } = render(
      <ThemeProvider theme={theme}><CompareDiff entryA={run(1, '{"note":"s3cret-old"}')} entryB={run(2, '{"note":"s3cret-new"}')} secrets={[]} onClose={() => {}} /></ThemeProvider>
    );
    expect(container.textContent).toContain('s3cret-old');
    expect(container.textContent).toContain('s3cret-new');
    expect(container.textContent).toContain('note');
    expect(container.textContent).not.toContain('<redacted>');
  });

  it('S1/AC-4 shows a secret removed from the environment without value masking', () => {
    const { container } = render(
      <ThemeProvider theme={theme}><CompareDiff entryA={run(1, '{"note":"s3cret"}')} entryB={run(2, '{"note":"other"}')} secrets={[]} onClose={() => {}} /></ThemeProvider>
    );
    expect(container.textContent).toContain('s3cret');
    expect(container.textContent).not.toContain('<redacted>');
  });

  it('S1/AC-4 keeps the key name next to a masked value', () => {
    const { container } = render(
      <ThemeProvider theme={theme}><CompareDiff entryA={run(1, '{"access_token":"tok-one"}')} entryB={run(2, '{"access_token":"tok-two"}')} secrets={[]} onClose={() => {}} /></ThemeProvider>
    );
    expect(container.textContent).toContain('access_token');
    expect(container.textContent).toContain('<redacted>');
    expect(container.textContent).not.toContain('tok-one');
    expect(container.textContent).not.toContain('tok-two');
  });

  it('S1/AC-4 marks a form password field as changed by name without its values', () => {
    const formRun = (timestamp, data) => ({
      ...run(timestamp, ''),
      requestSent: { url: 'https://x.test/api', method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, data }
    });
    const { container } = render(
      <ThemeProvider theme={theme}><CompareDiff entryA={formRun(1, 'password=pw-one')} entryB={formRun(2, 'password=pw-two')} secrets={[]} onClose={() => {}} /></ThemeProvider>
    );
    expect(container.textContent).toContain('password');
    const passwordLine = Array.from(container.querySelectorAll('[data-testid="compare-body-line"]'))
      .find((line) => line.textContent.includes('password'));
    expect(passwordLine).toHaveAttribute('data-change-index');
    expect(container.textContent).not.toContain('pw-one');
    expect(container.textContent).not.toContain('pw-two');
  });
});
