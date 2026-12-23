import { useState } from 'react';
import Modal from 'components/Modal';
import Summary from './Summary';
import RequestSection from './RequestSection';
import ResponseSection from './ResponseSection';
import BodyDiff from './BodyDiff';
import Notice from './Notice';
import StyledWrapper from './StyledWrapper';
import { formatRunLabel } from './orient';
import { useCompareResult } from './useCompareResult';

const NO_SECRETS = [];

const CompareDiff = ({ entryA, entryB, secrets = NO_SECRETS, stale = false, onClose }) => {
  const [swapped, setSwapped] = useState(false);
  const [layout, setLayout] = useState('side');
  const [onlyChanges, setOnlyChanges] = useState(false);
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);

  const { result, error } = useCompareResult(entryA, entryB, secrets);
  const requestBodyRows = result?.request.filter((row) => row.group === 'body') ?? [];
  const responseBodyRows = result?.response.filter((row) => row.group === 'responseBody') ?? [];
  const notices = [
    ...(result?.notices ?? []),
    ...(stale ? [{ kind: 'deleted' }] : [])
  ];

  return (
    <Modal size="lg" title="Compare runs" handleCancel={onClose} hideFooter>
      <StyledWrapper>
        <div className="compare-diff" data-testid="compare-diff">
          {error && <div className="compare-error" role="alert" data-testid="compare-error">The comparison failed.</div>}
          {!result && !error && <div className="compare-progress" data-testid="compare-progress">Comparing responses...</div>}
          {result && (
            <>
              <Summary
                requestChanges={result.requestChanges}
                responseChanges={result.responseChanges}
                notCompared={[...result.request, ...result.response].some((row) => row.status === 'not compared')}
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
            </>
          )}
          <Notice notices={notices} />
          {result && (
            <>
              <div className="compare-columns">
                <RequestSection rows={result.request} swapped={swapped} onlyChanges={onlyChanges} />
                <ResponseSection rows={result.response} swapped={swapped} onlyChanges={onlyChanges} />
              </div>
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
      </StyledWrapper>
    </Modal>
  );
};

export default CompareDiff;
