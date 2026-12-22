Status: partial
Pass: 1
Round: 1
Progress: 13/25 tasks complete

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
- 2.6: done - bruno - d6434eebe
- 2.7: not done - bruno - the deleted-entry case is not built; the tick from an earlier round was removed
- 2.8: done - bruno - d6434eebe
- 2.9: done - bruno - d6434eebe
- 3.1: not done - bruno - useCompareSelection.js and its spec exist; the hook is not yet wired into Timeline/index.js
- 3.2 to 3.4: not done - bruno - not built
- 4.1 to 4.7: not done - bruno - not built

Check: none
Tests run in this pass (packages/bruno-app, one spec file at a time with jest --runInBand): runKey, selection, jsonDiff, bodyDiff, largeBody, requestAdapter, mask, compareEntries, diffWorker, and useCompareSelection specs pass. packages/bruno-common redaction specs pass.
Not run: the bruno-app build and lint; the bruno-electron tests for context.js.

## Artifact notes
- openspec/changes/response-comparison-diff-mode/tasks.md 2.7: names a deleted-entry notice that the compare model does not produce -> no deleted-entry path exists in compareEntries - detail
- design.md, body diff for binary files: the file row shows "not compared" with the byte sizes and hashes, never "identical" - detail

## Blocked
None.

## Remaining
- 2.7: deleted-entry notice (see Artifact notes)
- 3.1: wire useCompareSelection into Timeline/index.js, then tick
- 3.2: TimelineItem checkbox and SelectRun
- 3.3: CompareRuns toolbar button and tooltip
- 3.4: RowMenu with Compare selected and Compare with...
- 4.1 to 4.7: CompareDiff modal and its sections, Notice, integration test and ChangeNavigation
- bruno-app build and lint after phase 4
- diffWorker.js is in place; the modal does not yet call it, so the diff currently runs on the main thread when the modal is built
