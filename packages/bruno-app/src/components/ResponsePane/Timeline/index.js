import React, { useEffect, useMemo, useRef, useState } from 'react';
import StyledWrapper from './StyledWrapper';
import { findItemInCollection, findParentItemInCollection } from 'utils/collections/index';
import { get } from 'lodash';
import TimelineItem from './TimelineItem/index';
import GrpcTimelineItem from './GrpcTimelineItem/index';
import { usePersistedState } from 'hooks/usePersistedState';
import { useTrackScroll } from 'hooks/useTrackScroll';
import { buildTimelineEntries, getEntryKind, countByKind } from './buildEntries';
import { FILTER_CHIPS } from './entryMeta';
import { useCompareSelection } from './useCompareSelection';
import CompareRuns from './CompareRuns/index';
import CompareDiff from './CompareDiff/index';
import { getCompareSecrets } from 'utils/compare/secretsForCompare';
import { orderByTime } from 'utils/compare/selection';
import { getRunKey } from 'utils/compare/runKey';

const toCompareEntry = (entry) => ({
  ...entry,
  requestSent: entry.data?.request,
  response: entry.data?.response
});

const getEffectiveAuthSource = (collection, item) => {
  const authMode = item.draft ? get(item, 'draft.request.auth.mode') : get(item, 'request.auth.mode');
  if (authMode !== 'inherit') return null;

  const collectionRoot = collection?.draft?.root || collection?.root || {};
  const collectionAuth = get(collectionRoot, 'request.auth');
  let effectiveSource = {
    type: 'collection',
    uid: collection.uid,
    auth: collectionAuth
  };

  // Get path from collection to item
  let path = [];
  let currentItem = findItemInCollection(collection, item?.uid);
  while (currentItem) {
    path.unshift(currentItem);
    currentItem = findParentItemInCollection(collection, currentItem?.uid);
  }

  // Check folders in reverse to find the closest auth configuration
  for (let i of [...path].reverse()) {
    if (i.type === 'folder') {
      const folderAuth = get(i, 'root.request.auth');
      if (folderAuth && folderAuth.mode && folderAuth.mode !== 'none' && folderAuth.mode !== 'inherit') {
        effectiveSource = {
          type: 'folder',
          uid: i.uid,
          auth: folderAuth
        };
        break;
      }
    }
  }

  return effectiveSource;
};

const Timeline = ({ collection, item }) => {
  const wrapperRef = useRef(null);
  const [scroll, setScroll] = usePersistedState({ key: `response-timeline-scroll-${item.uid}`, default: 0 });
  useTrackScroll({ ref: wrapperRef, selector: null, onChange: setScroll, initialValue: scroll });
  const [activeFilter, setActiveFilter] = useState('all');

  // Get the effective auth source if auth mode is inherit
  const itemAuthMode = item.draft?.request?.auth?.mode ?? item.request?.auth?.mode ?? item.root?.request?.auth?.mode;
  const authSource = useMemo(
    () => getEffectiveAuthSource(collection, item),
    [item, itemAuthMode, collection]
  );
  const isGrpcRequest = item.type === 'grpc-request' || item.type === 'ws-request';

  const entries = useMemo(
    () => buildTimelineEntries(collection?.timeline, item.uid, authSource),
    [collection?.timeline, item.uid, authSource]
  );
  const counts = useMemo(() => countByKind(entries), [entries]);
  const runEntries = useMemo(() => entries.filter((entry) => entry.type === 'request' && !isGrpcRequest), [entries, isGrpcRequest]);
  const compareSelection = useCompareSelection(runEntries);
  const [compared, setCompared] = useState(null);
  const compareSecretsKey = useMemo(() => JSON.stringify(getCompareSecrets(collection)), [collection]);
  const compareSecrets = useMemo(() => JSON.parse(compareSecretsKey), [compareSecretsKey]);

  const openComparison = (entryA, entryB) => {
    const [older, newer] = orderByTime(entryA, entryB);
    setCompared([toCompareEntry(older), toCompareEntry(newer)]);
  };
  const comparedStale = useMemo(() => {
    if (!compared) return false;
    const liveKeys = new Set(runEntries.map(getRunKey));
    return compared.some((entry) => !liveKeys.has(getRunKey(entry)));
  }, [compared, runEntries]);
  const openSelected = () => {
    const [entryA, entryB] = compareSelection.selectedEntries;
    openComparison(entryA, entryB);
  };
  const candidatesFor = (entry) =>
    runEntries.filter((other) => other !== entry && other.itemUid === entry.itemUid);

  const visibleChips = FILTER_CHIPS.filter((chip) => chip.id === 'all' || counts[chip.id] > 0);
  const hasOtherKinds = counts.pre > 0 || counts.post > 0 || counts.oauth > 0;
  const showFilterBar = entries.length > 0 && hasOtherKinds;

  useEffect(() => {
    if (activeFilter === 'all') return;
    const stillVisible = visibleChips.some((chip) => chip.id === activeFilter);
    if (!stillVisible) setActiveFilter('all');
  }, [activeFilter, visibleChips]);

  return (
    <StyledWrapper
      className="pb-4 w-full flex flex-grow flex-col"
      ref={wrapperRef}
    >
      {runEntries.length > 1 && (
        <CompareRuns canCompare={compareSelection.canCompare} reason={compareSelection.reason} onCompare={openSelected} />
      )}

      {showFilterBar && (
        <div className="timeline-filter-bar" data-testid="timeline-filter-bar">
          {visibleChips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              className={`timeline-chip ${activeFilter === chip.id ? 'is-active' : ''}`}
              onClick={() => setActiveFilter(chip.id)}
              data-testid={`timeline-chip-${chip.id}`}
            >
              {chip.label}
              <span className="timeline-chip-count" data-testid="timeline-chip-count">{counts[chip.id] ?? 0}</span>
            </button>
          ))}
        </div>
      )}

      <div className="timeline-container" data-testid="timeline-container">
        {entries.map((entry, index) => {
          const kind = getEntryKind(entry);
          if (activeFilter !== 'all' && activeFilter !== kind) return null;

          if (entry.type === 'request') {
            const { data, timestamp, eventType } = entry;
            const { request, response, eventData = {}, timestamp: eventTimestamp = timestamp } = data;

            if (isGrpcRequest) {
              return (
                <div key={index} className="timeline-event" data-testid="timeline-item">
                  <GrpcTimelineItem
                    timestamp={eventTimestamp}
                    request={request}
                    response={response}
                    eventType={eventType}
                    eventData={eventData}
                    item={item}
                    collection={collection}
                  />
                </div>
              );
            }

            return (
              <div key={index} className="timeline-event" data-testid="timeline-item">
                <TimelineItem
                  timestamp={timestamp}
                  request={request}
                  response={response}
                  item={item}
                  collection={collection}
                  source="main"
                  selection={{
                    checked: compareSelection.isSelected(entry),
                    onToggle: () => compareSelection.toggle(entry)
                  }}
                  menu={{
                    canCompareSelected: compareSelection.canCompare,
                    onCompareSelected: openSelected,
                    candidates: candidatesFor(entry),
                    onCompareWith: (candidate) => openComparison(entry, candidate)
                  }}
                />
              </div>
            );
          }

          if (entry.type === 'oauth2' && entry._oauth2Child) {
            return (
              <div key={index} className="timeline-event" data-testid="timeline-item">
                <TimelineItem
                  timestamp={entry.timestamp}
                  request={entry._oauth2Child.request}
                  response={entry._oauth2Child.response}
                  item={item}
                  collection={collection}
                  source="oauth2.0"
                  isOauth2={true}
                />
              </div>
            );
          }

          if (entry.type === 'scripted-request') {
            return (
              <div key={index} className="timeline-event" data-testid="timeline-item">
                <TimelineItem
                  timestamp={entry.timestamp}
                  request={entry.data?.request}
                  response={entry.data?.response}
                  error={entry.data?.error}
                  item={item}
                  collection={collection}
                  source={entry.source || 'sendRequest'}
                  scope={entry.scope}
                  phase={entry.phase}
                />
              </div>
            );
          }

          return null;
        })}
      </div>

      {compared && (
        <CompareDiff entryA={compared[0]} entryB={compared[1]} secrets={compareSecrets} stale={comparedStale} onClose={() => setCompared(null)} />
      )}
    </StyledWrapper>
  );
};

export default Timeline;
