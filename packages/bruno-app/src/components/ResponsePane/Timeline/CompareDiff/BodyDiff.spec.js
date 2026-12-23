import '@testing-library/jest-dom';
import { render, fireEvent } from '@testing-library/react';
import BodyDiff, { ignoreWhitespaceChanges } from './BodyDiff';
import { compareEntries } from 'utils/compare/compareEntries';

const textRow = (status, text) => ({
  group: 'responseBody',
  kind: 'text',
  status,
  valueA: status === 'added' ? '' : text,
  valueB: status === 'removed' ? '' : text
});

const rows = [textRow('same', 'keep'), textRow('removed', 'old line'), textRow('added', 'new line')];

const jsonRun = (data) => ({
  type: 'request',
  requestSent: { url: 'https://x.test/api', method: 'GET', headers: {} },
  response: { status: 200, headers: { 'content-type': 'application/json' }, data, duration: 10, size: 10 }
});

describe('Compare BodyDiff', () => {
  it('S1/AC-3 renders side-by-side cells with the status of each line', () => {
    const { getAllByTestId } = render(
      <BodyDiff requestRows={[]} responseRows={rows} layout="side" swapped={false} onlyChanges={false} ignoreWhitespace={false} />
    );
    expect(getAllByTestId('compare-body-line')).toHaveLength(3);
    expect(getAllByTestId('compare-body-line')[1].textContent).toContain('old line');
  });

  it('S1/AC-3 renders inline with signed lines', () => {
    const { container } = render(
      <BodyDiff requestRows={[]} responseRows={rows} layout="inline" swapped={false} onlyChanges={false} ignoreWhitespace={false} />
    );
    expect(container.querySelector('.compare-body-inline').textContent).toContain('-old line');
    expect(container.querySelector('.compare-body-inline').textContent).toContain('+new line');
  });

  it('S1/AC-3 hides unchanged lines with Show only changes', () => {
    const { getAllByTestId } = render(
      <BodyDiff requestRows={[]} responseRows={rows} layout="side" swapped={false} onlyChanges ignoreWhitespace={false} />
    );
    expect(getAllByTestId('compare-body-line')).toHaveLength(2);
  });

  it('S1/AC-4 shows masked body values from the diff model', () => {
    const masked = [{ group: 'body', name: 'body', status: 'not compared', valueA: '<redacted>', valueB: '<redacted>' }];
    const { container } = render(
      <BodyDiff requestRows={masked} responseRows={[]} layout="side" swapped={false} onlyChanges={false} ignoreWhitespace={false} />
    );
    expect(container.textContent).toContain('<redacted>');
    expect(container.textContent).not.toContain('tok-one');
    expect(container.textContent).not.toContain('tok-two');
  });

  it('S1/AC-4 marks a masked JSON token field as changed at its path without its raw values', () => {
    const { response } = compareEntries(
      jsonRun({ access_token: 'tok-one' }),
      jsonRun({ access_token: 'tok-two' })
    );
    const { container } = render(
      <BodyDiff requestRows={[]} responseRows={response} layout="side" swapped={false} onlyChanges={false} ignoreWhitespace={false} />
    );
    expect(container.textContent).toContain('$.access_token');
    expect(container.textContent).toContain('<redacted>');
    expect(container.textContent).not.toContain('tok-one');
    expect(container.textContent).not.toContain('tok-two');
    const maskedLine = Array.from(container.querySelectorAll('[data-testid="compare-body-line"]'))
      .find((line) => line.textContent.includes('<redacted>'));
    expect(maskedLine).toHaveAttribute('data-change-index');
  });

  it('S1/AC-3 pairs a removed and an added line that differ only in whitespace when ignoring whitespace', () => {
    const paired = ignoreWhitespaceChanges([
      { group: 'responseBody', kind: 'text', status: 'removed', valueA: 'a  b', valueB: '' },
      { group: 'responseBody', kind: 'text', status: 'added', valueA: '', valueB: 'a b' }
    ]);
    expect(paired).toHaveLength(1);
    expect(paired[0].status).toBe('same');
  });

  it('S1/AC-3 moves between changes with the n and p keys', () => {
    const { getByTestId } = render(
      <BodyDiff requestRows={[]} responseRows={rows} layout="side" swapped={false} onlyChanges={false} ignoreWhitespace={false} />
    );
    expect(getByTestId('compare-change-position')).toHaveTextContent('1 of 2');
    fireEvent.keyDown(getByTestId('compare-body'), { key: 'n' });
    expect(getByTestId('compare-change-position')).toHaveTextContent('2 of 2');
  });

  it('S1/AC-3 shows No differences found for each body block without changes', () => {
    const same = [textRow('same', 'equal line')];
    const { getAllByText, getByText } = render(
      <BodyDiff requestRows={same} responseRows={rows} layout="side" swapped={false} onlyChanges={false} ignoreWhitespace={false} />
    );
    expect(getAllByText('No differences found')).toHaveLength(1);
    expect(getByText('Request body')).toBeInTheDocument();
  });

  it('S1/AC-4 shows a not compared body instead of No differences found', () => {
    const redacted = [{ group: 'body', name: 'body', status: 'not compared', valueA: '<request body redacted>', valueB: '<request body redacted>' }];
    const { getByTestId, getAllByText } = render(
      <BodyDiff requestRows={redacted} responseRows={[]} layout="side" swapped={false} onlyChanges ignoreWhitespace={false} />
    );
    expect(getByTestId('compare-change-position')).toHaveTextContent('0 changes');
    expect(getAllByText(/<request body redacted>/)).toHaveLength(2);
    expect(getAllByText('No differences found')).toHaveLength(1);
  });

  it('S1/AC-3 ignores object key order in a JSON comparison', () => {
    const { response } = compareEntries(jsonRun({ a: 1, b: 2 }), jsonRun({ b: 2, a: 1 }));
    const { getAllByText } = render(
      <BodyDiff requestRows={[]} responseRows={response} layout="side" swapped={false} onlyChanges={false} ignoreWhitespace={false} />
    );
    expect(getAllByText('No differences found')).toHaveLength(2);
  });

  it('S1/AC-3 reports each moved array element with its array path', () => {
    const { response } = compareEntries(jsonRun({ items: [1, 2, 3] }), jsonRun({ items: [3, 2, 1] }));
    const { container } = render(
      <BodyDiff requestRows={[]} responseRows={response} layout="side" swapped={false} onlyChanges={false} ignoreWhitespace={false} />
    );
    expect(container.textContent).toContain('$.items[0]');
    expect(container.textContent).toContain('$.items[2]');
  });

  it('S1/AC-3 reports a changed nested JSON request value by its path and skips key order', () => {
    const jsonRequest = (data) => ({
      ...jsonRun({}),
      requestSent: { url: 'https://x.test/api', method: 'POST', headers: { 'content-type': 'application/json' }, data }
    });
    const { request } = compareEntries(jsonRequest('{"a":1,"b":{"c":2}}'), jsonRequest('{"b":{"c":3},"a":1}'));
    const { container } = render(
      <BodyDiff requestRows={request} responseRows={[]} layout="side" swapped={false} onlyChanges={false} ignoreWhitespace={false} />
    );
    expect(container.textContent).toContain('$.b.c');
    expect(container.textContent).not.toContain('$.a');
    expect(container.textContent).toContain('No differences found');
  });

  it('S1/AC-3 renders the body inside a virtualised list', () => {
    const { container } = render(
      <BodyDiff requestRows={[]} responseRows={rows} layout="inline" swapped={false} onlyChanges={false} ignoreWhitespace={false} />
    );
    expect(container.querySelector('[data-virtuoso-scroller="true"]')).not.toBeNull();
  });
});
