import { useRef, useState } from 'react';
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

const isText = (row) => row.kind === 'text';

const sideBySideCells = (row) => {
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

const BodyBlock = ({ title, rows, layout, swapped, onlyChanges, ignoreWhitespace, changeIndex }) => {
  const prepared = ignoreWhitespace ? ignoreWhitespaceChanges(rows) : rows;
  const visible = prepared
    .filter((row) => !onlyChanges || row.status !== 'same')
    .map((row) => orientRow(row, swapped));
  if (visible.length === 0) return null;
  return (
    <div className="compare-body-block">
      <h4>{title}</h4>
      {layout === 'side' ? (
        <div className="compare-body-side" role="table">
          {visible.map((row, index) => {
            const [left, right] = sideBySideCells(row);
            const changeId = row.status !== 'same' ? changeIndex.indexOf(`${title}:${index}`) : -1;
            return (
              <div key={index} className="compare-body-line" data-change-index={changeId >= 0 ? changeId : undefined} data-testid="compare-body-line">
                <span className={`compare-body-cell ${left.className}`}>{left.text}</span>
                <span className={`compare-body-cell ${right.className}`}>{right.text}</span>
              </div>
            );
          })}
        </div>
      ) : (
        <pre className="compare-body-inline">
          {visible.flatMap((row, index) => inlineLines(row).map((line, lineIndex) => {
            const changeId = row.status !== 'same' && lineIndex === 0 ? changeIndex.indexOf(`${title}:${index}`) : -1;
            return (
              <div key={`${index}-${lineIndex}`} className={`compare-body-line ${line.className}`} data-change-index={changeId >= 0 ? changeId : undefined} data-testid="compare-body-line">
                <span className="compare-body-sign">{line.sign}</span>{line.text}
              </div>
            );
          }))}
        </pre>
      )}
    </div>
  );
};

const BodyDiff = ({ requestRows, responseRows, layout, swapped, onlyChanges, ignoreWhitespace }) => {
  const containerRef = useRef(null);
  const [position, setPosition] = useState(0);
  const bodyBlocks = [
    { title: 'Request body', rows: requestRows },
    { title: 'Response body', rows: responseRows }
  ];
  const changeKeys = [];
  bodyBlocks.forEach(({ title, rows }) => {
    const prepared = ignoreWhitespace ? ignoreWhitespaceChanges(rows) : rows;
    prepared
      .filter((row) => !onlyChanges || row.status !== 'same')
      .forEach((row, index) => {
        if (row.status !== 'same') changeKeys.push(`${title}:${index}`);
      });
  });
  const count = changeKeys.length;
  const current = count === 0 ? 0 : Math.min(position, count - 1);

  const go = (next) => {
    if (count === 0) return;
    setPosition(next);
    containerRef.current?.querySelector(`[data-change-index="${next}"]`)?.scrollIntoView?.({ block: 'center' });
  };
  const onKeyDown = (ev) => {
    if (ev.key === 'n') go((current + 1) % count);
    if (ev.key === 'p') go((current - 1 + count) % count);
  };

  return (
    <div className="compare-body" ref={containerRef} onKeyDown={onKeyDown} tabIndex={-1} data-testid="compare-body">
      <ChangeNavigation
        count={count}
        position={current}
        onPrev={() => go((current - 1 + count) % count)}
        onNext={() => go((current + 1) % count)}
      />
      {bodyBlocks.map(({ title, rows }) => (
        <BodyBlock
          key={title}
          title={title}
          rows={rows}
          layout={layout}
          swapped={swapped}
          onlyChanges={onlyChanges}
          ignoreWhitespace={ignoreWhitespace}
          changeIndex={changeKeys}
        />
      ))}
    </div>
  );
};

export default BodyDiff;
