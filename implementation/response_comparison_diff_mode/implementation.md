Status: partial
Pass: 1
Round: 2
Progress: 25/25 tasks complete (round 2 rework: reviewer items below)

- 1.1: done - bruno - d6434eebe
- 1.2: done - bruno - d6434eebe
- 1.3: done - bruno - d6434eebe
- 1.4: done - bruno - d6434eebe
- 1.5: done - bruno - d6434eebe
- 2.1: done - bruno - d6434eebe
- 2.2: done - bruno - d6434eebe
- 2.3: done - bruno - d6434eebe
- 2.4: done - bruno - d6434eebe
- 2.5: done - bruno - d6434eebe
- 2.6: done (fixed in pass 3: secret values now reach the modal) - bruno - d6434eebe, 2f0176c8b
- 2.7: done - bruno - bba9363b4
- 2.8: done (fixed in pass 3: the modal now runs the comparison in the worker) - bruno - d6434eebe, 2f0176c8b
- 2.9: done - bruno - d6434eebe
- 3.1: done (fixed in pass 3: the Timeline passes secret values to the modal) - bruno - bba9363b4, 2f0176c8b
- 3.2: done - bruno - bba9363b4
- 3.3: done - bruno - bba9363b4
- 3.4: done - bruno - bba9363b4
- 4.1: done (fixed in pass 3: progress indicator while comparing) - bruno - bba9363b4, 2f0176c8b
- 4.2: done - bruno - bba9363b4
- 4.3: done - bruno - bba9363b4
- 4.4: done - bruno - bba9363b4
- 4.5: done - bruno - bba9363b4
- 4.6: done - bruno - bba9363b4
- 4.7: done - bruno - bba9363b4

Check: none (no Quick Check ran before this pass; round 2 review is the start point).

Round 2 reviewer items built in this pass (commit 1cca8a763, Apply pass 1):
- Masking: sensitive keys are redacted at any depth (redactTree in utils/compare/mask.js); the diff compares raw values and masks only the displayed ones (utils/compare/jsonDiff.js), so two different secrets still register as a change. Key=value text masking handles escaped quotes and spaces.
- Null request or response is handled by the request adapter (utils/compare/requestAdapter.js); failed-run messages are masked.
- Binary bodies: identical or differs by size and hash (utils/compare/bodyDiff.js, compareBinary), no longer "not compared". "not compared" now only for redacted rows.
- Duration and size rows are metric rows and do not count as changes (utils/compare/compareEntries.js).
- BR-2: the older run is A and the newer is B for both Compare selected and Compare with (utils/compare/selection.js orderByTime, Timeline/index.js openComparison).
- Worker failures set an error state (utils/compare/diffWorker.js, CompareDiff/useCompareResult.js) and the modal shows it (CompareDiff/index.js).
- A run that is no longer in the timeline raises a "deleted" notice in the modal (Timeline/index.js comparedStale).
- Modal styles moved to CompareDiff/StyledWrapper.js using the theme status colours, with fallbacks for the partial test theme.

Tests added or changed (packages/bruno-app):
- S1/AC-5 binary file identical and differs (compareEntries.spec.js); bodyDiff.spec.js binary cases.
- S1/AC-5 duration and size rows not counted (compareEntries.spec.js).
- S1/AC-1 orderByTime (selection.spec.js).
- S1/AC-6 worker error state (useCompareResult.spec.js).

Tests and lint run: `npx jest --runInBand src/utils/compare src/components/ResponsePane/Timeline` from packages/bruno-app: 25 suites, 109 tests pass. ESLint on the changed files: 0 errors; the 3 warnings are in lines of Timeline/index.js this pass did not touch.

## Remaining
Reviewer items of round 2 not built in this pass (all 25 tasks are ticked; these are rework items):
- BodyDiff: "No differences found" per body block; Virtuoso row virtualisation with scrollToIndex for n / p navigation (CompareDiff/BodyDiff.js, BodyDiff.spec.js).
- DiffRow/ResponseSection: metric rows and binary display in the response section, and specs for them.
- TimelineItem keydown guard (TimelineItem/index.js handleRowKeyDown) and its spec.
- Stable secrets key in Timeline is already memoised on collection; no change needed.

## Resolved
- Verify pass 1 C1 (secret values not passed to the diff modal, Timeline/index.js:214): fixed in 2f0176c8b. Timeline computes the secret values with getCompareSecrets (utils/compare/secretsForCompare.js) and passes them to CompareDiff.
- Verify pass 1 C2 (diff ran synchronously on the main thread, no progress): fixed in 2f0176c8b. CompareDiff runs the comparison through diffWorker.js via useCompareResult and createDiffWorker, and shows "Comparing responses..." until the result arrives.
- Round 2 reviewer items listed under "built in this pass" above.

## Artifact notes
- design.md, body diff for binary files: the file row now shows identical or differs by size and hash (round 2), where the earlier note said "not compared" - detail
- openspec/changes/response-comparison-diff-mode/proposal.md "## Traceability": S1/AC-3 omits task 4.7 and S1/AC-6 omits task 4.5, both of which name these criteria in their "covers:" text (from verification.md, pass 1) - detail
- createDiffWorker.js is a separate module, because Jest cannot parse the `import.meta.url` of a Worker URL; the modal specs mock it. The design names diffWorker.js only - detail
