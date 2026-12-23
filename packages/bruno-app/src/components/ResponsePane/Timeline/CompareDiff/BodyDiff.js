import { useMemo, useRef, useState } from 'react';
import { Virtuoso } from 'react-virtuoso';
import ChangeNavigation from './ChangeNavigation';
import { orientRow } from './orient';

const normalizeWhitespace = (text) => String(text ?? '').replace(/\s+/g, '');

export const ignoreWhitespaceChanges = (rows) => {
  const out = [];
  for (let index = 0; index < rows.length; index++) {
    const row = rows[index];
    const next = rows[index + 1];
    if (row.status === 'removed' && next?.status === 'added' && normalizeWhitespace(row.valueA) === normalizeWhitespace(next.valueB)) {
      out.push({ ...row, status: 'same', valueB: row.valueA });
      index++;
    } else {
      out.push(row);
    }
  }
  return out;
};

const isChangedRow = (row) => row.status !== 'same' && row.status !== 'not compared';

const isText = (row) => row.kind === 'text';

const sideCells = (row) => {
  if (isText(row)) return [{ text: row.valueA, className: `is-${row.status}` }, { text: row.valueB, className: `is-${row.status}` }];
  if (row.status === 'same') return [{ text: `${row.name}: ${row.valueA}`, className: 'is-same' }, { text: `${row.name}: ${row.valueB}`, className: 'is-same' }];
  return [
    { text: row.valueA === '' ? '' : `${row.name}: ${row.valueA}`, className: `is-${row.status}` },
    { text: row.valueB === '' ? '' : `${row.name}: ${row.valueB}`, className: `is-${row.status}` }
  ];
};

const inlineLines = (row) => {
  if (isText(row)) {
    const sign = { added: '+', removed: '-' }[row.status] ?? ' ';
    return [{ sign, text: row.status === 'added' ? row.valueB : row.valueA, className: `is-${row.status}` }];
  }
  if (row.status === 'changed') {
    return [
      { sign: '-', text: `${row.name}: ${row.valueA}`, className: 'is-removed' },
      { sign: '+', text: `${row.name}: ${row.valueB}`, className: 'is-added' }
    ];
  }
  if (row.status === 'added') return [{ sign: '+', text: `${row.name}: ${row.valueB}`, className: 'is-added' }];
  if (row.status === 'removed') return [{ sign: '-', text: `${row.name}: ${row.valueA}`, className: 'is-removed' }];
  return [{ sign: ' ', text: `${row.name}: ${row.valueA}`, className: `is-${row.status}` }];
};

const buildLines = ({ blocks, layout, swapped, onlyChanges, ignoreWhitespace }) => {
  const lines = [];
  const changeLines = [];
  blocks.forEach(({ title, rows }) => {
    const prepared = ignoreWhitespace ? ignoreWhitespaceChanges(rows) : rows;
    lines.push({ key: `${title}:title`, type: 'title', title });
    const notCompared = prepared.some((row) => row.status === 'not compared');
    if (!notCompared && !prepared.some(isChangedRow)) lines.push({ key: `${title}:none`, type: 'none' });
    prepared
      .filter((row) => !onlyChanges || row.status !== 'same')
      .forEach((raw, index) => {
        const row = orientRow(raw, swapped);
        const changed = isChangedRow(row);
        const pieces = layout === 'side'
          ? [{ type: 'side', cells: sideCells(row) }]
          : inlineLines(row).map((line) => ({ type: 'inline', ...line }));
        pieces.forEach((piece, pieceIndex) => {
          const changeId = changed && pieceIndex === 0 ? changeLines.length : undefined;
          if (changeId !== undefined) changeLines.push(lines.length);
          lines.push({ key: `${title}:${index}:${pieceIndex}`, changeId, ...piece });
        });
      });
  });
  return { lines, changeLines };
};

const renderLine = (line) => {
  if (line.type === 'title') return <h4>{line.title}</h4>;
  if (line.type === 'none') return <div className="compare-empty">No differences found</div>;
  if (line.type === 'side') {
    const [left, right] = line.cells;
    return (
      <div className="compare-body-line" data-testid="compare-body-line" data-change-index={line.changeId}>
        <span className={`compare-body-cell ${left.className}`}>{left.text}</span>
        <span className={`compare-body-cell ${right.className}`}>{right.text}</span>
      </div>
    );
  }
  return (
    <div className={`compare-body-line ${line.className}`} data-testid="compare-body-line" data-change-index={line.changeId}>
      <span className="compare-body-sign">{line.sign}</span>{line.text}
    </div>
  );
};

const BodyDiff = ({ requestRows, responseRows, layout, swapped, onlyChanges, ignoreWhitespace }) => {
  const virtuosoRef = useRef(null);
  const [position, setPosition] = useState(0);
  const { lines, changeLines } = useMemo(
    () => buildLines({
      blocks: [
        { title: 'Request body', rows: requestRows },
        { title: 'Response body', rows: responseRows }
      ],
      layout,
      swapped,
      onlyChanges,
      ignoreWhitespace
    }),
    [requestRows, responseRows, layout, swapped, onlyChanges, ignoreWhitespace]
  );
  const count = changeLines.length;
  const current = count === 0 ? 0 : Math.min(position, count - 1);

  const go = (next) => {
    if (count === 0) return;
    setPosition(next);
    virtuosoRef.current?.scrollToIndex?.({ index: changeLines[next], align: 'center' });
  };
  const onKeyDown = (ev) => {
    if (ev.key === 'n') go((current + 1) % count);
    if (ev.key === 'p') go((current - 1 + count) % count);
  };

  return (
    <div className="compare-body" onKeyDown={onKeyDown} tabIndex={-1} data-testid="compare-body">
      <ChangeNavigation
        count={count}
        position={current}
        onPrev={() => go((current - 1 + count) % count)}
        onNext={() => go((current + 1) % count)}
      />
      <div className={layout === 'side' ? 'compare-body-side' : 'compare-body-inline'}>
        <Virtuoso
          ref={virtuosoRef}
          style={{ height: '50vh' }}
          data={lines}
          initialItemCount={Math.min(lines.length, 40)}
          computeItemKey={(_, line) => line.key}
          itemContent={(_, line) => renderLine(line)}
        />
      </div>
    </div>
  );
};

export default BodyDiff;
