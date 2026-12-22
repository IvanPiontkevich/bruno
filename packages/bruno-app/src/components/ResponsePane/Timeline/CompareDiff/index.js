import { useState } from 'react';
import Modal from 'components/Modal';
import Summary from './Summary';
import RequestSection from './RequestSection';
import ResponseSection from './ResponseSection';
import BodyDiff from './BodyDiff';
import Notice from './Notice';
import { formatRunLabel } from './orient';
import { useCompareResult } from './useCompareResult';

const NO_SECRETS = [];

const CompareDiff = ({ entryA, entryB, secrets = NO_SECRETS, onClose }) => {
  const [swapped, setSwapped] = useState(false);
  const [layout, setLayout] = useState('side');
  const [onlyChanges, setOnlyChanges] = useState(false);
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);

  const result = useCompareResult(entryA, entryB, secrets);
  const requestBodyRows = result?.request.filter((row) => row.group === 'body') ?? [];
  const responseBodyRows = result?.response.filter((row) => row.group === 'responseBody') ?? [];

  return (
    <Modal size="lg" title="Compare runs" handleCancel={onClose} hideFooter>
      <div className="compare-diff" data-testid="compare-diff">
        {!result ? (
          <div className="compare-progress" data-testid="compare-progress">Comparing responses...</div>
        ) : (
          <>
            <Summary
              requestChanges={result.requestChanges}
              responseChanges={result.responseChanges}
              labelA={formatRunLabel(entryA)}
              labelB={formatRunLabel(entryB)}
              swapped={swapped}
              onSwap={() => setSwapped((value) => !value)}
            />
            <div className="compare-controls">
              <label>
                <input type="radio" name="compare-layout" checked={layout === 'side'} onChange={() => setLayout('side')} />
                Side by side
              </label>
              <label>
                <input type="radio" name="compare-layout" checked={layout === 'inline'} onChange={() => setLayout('inline')} />
                Inline
              </label>
              <label>
                <input type="checkbox" checked={onlyChanges} onChange={(ev) => setOnlyChanges(ev.target.checked)} />
                Show only changes
              </label>
              <label>
                <input type="checkbox" checked={ignoreWhitespace} onChange={(ev) => setIgnoreWhitespace(ev.target.checked)} />
                Ignore whitespace
              </label>
            </div>
            <Notice notices={result.notices} />
            <RequestSection rows={result.request} swapped={swapped} onlyChanges={onlyChanges} />
            <ResponseSection rows={result.response} swapped={swapped} onlyChanges={onlyChanges} />
            <BodyDiff
              requestRows={requestBodyRows}
              responseRows={responseBodyRows}
              layout={layout}
              swapped={swapped}
              onlyChanges={onlyChanges}
              ignoreWhitespace={ignoreWhitespace}
            />
          </>
        )}
      </div>
    </Modal>
  );
};

export default CompareDiff;
