Status: implemented
Pass: 2
Round: 2
Progress: 25/25 tasks complete (round 2 rework: all reviewer items built)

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
- 3.1: done (round 2 pass 2: secret values memo keyed on content, so unrelated collection updates do not restart the worker) - bruno - bba9363b4, 2f0176c8b, 4950a77fb
- 3.2: done (round 2 pass 2: row keydown ignores events from the checkbox and menu button) - bruno - bba9363b4, 4950a77fb
- 3.3: done - bruno - bba9363b4
- 3.4: done - bruno - bba9363b4
- 4.1: done (fixed in pass 3: progress indicator while comparing) - bruno - bba9363b4, 2f0176c8b
- 4.2: done - bruno - bba9363b4
- 4.3: done (round 2 pass 2: metric rows labelled "delta", not "changed") - bruno - bba9363b4, 4950a77fb
- 4.4: done (round 2 pass 2: body rows virtualised with Virtuoso, scrollToIndex for n/p, "No differences found" per body block) - bruno - bba9363b4, 4950a77fb
- 4.5: done - bruno - bba9363b4
- 4.6: done - bruno - bba9363b4
- 4.7: done - bruno - bba9363b4

Check: Quick Check of Apply pass 1 (round 2) passed; this pass also ran the affected suites itself (see below).
Round 2 reviewer items built in pass 2 (code commit 4950a77fb, test restore 1bc13b54f):
- Body rows virtualised: CompareDiff/BodyDiff.js renders the flattened lines with react-virtuoso; n and p call scrollToIndex on the change line.
- "No differences found" per body block when a block has no changed rows (request and response separately); a redacted body is not counted as a change.
- Binary bodies: the "file" row (identical or differs, with size and hash) is shown in the body block, as the body group holds it.
- Metric rows (duration, size) show their delta and the label "delta" (CompareDiff/DiffRow.js, data-metric); they are not counted.
- Row onKeyDown ignores events whose target is not the row itself (TimelineItem/index.js handleRowKeyDown), so the checkbox and the menu button do not toggle the row.
- Secret values passed to the worker are keyed on their content (Timeline/index.js): unrelated collection updates no longer restart the worker.

Tests added (packages/bruno-app):
- S1/AC-3 "No differences found" per block; S1/AC-3 redacted body not counted; S1/AC-3 body in a virtualised list (BodyDiff.spec.js).
- S1/AC-5 metric row labelled delta (ResponseSection.spec.js).
- S1/AC-1 Enter toggles the row; S1/AC-1 key events from the checkbox are ignored (TimelineItem/index.spec.js, new).
- S1/AC-4 secret values stable across unrelated collection changes (utils/compare/secretsForCompare.spec.js).

Builds, tests and lint run in this pass (Node 20, from the repository root):
- npm test --workspace=packages/bruno-app -- --runInBand src/components/ResponsePane/Timeline src/utils/compare: 26 suites, 113 tests pass (the run before the spec restore and the last edits: 26 suites, 115 tests pass).
- npm test --workspace=packages/bruno-app -- --runInBand src/utils/compare/secretsForCompare.spec.js: 4 tests pass.
- eslint on the changed files: 0 errors (warnings only, in lines this pass did not touch).

## Remaining
None: every task is ticked and every reviewer item of round 2 is built.

## Resolved
- Round 2 reviewer items (parent task c178b546, 2026-12-22T21:46:33Z): items 1-7 and 9 were built in pass 1 (1cca8a763); items 8, 10, 11 and 12 are built in pass 2 (4950a77fb).
- Round 2 pass 1 open items (implementation notes "Remaining" of 1f56f98c2): "No differences found" per block, Virtuoso, DiffRow and ResponseSection metric display, TimelineItem keydown guard, and their specs: built in pass 2.
- Keep secrets stable (reviewer item 10): was not handled in pass 1; built in pass 2.

## Artifact notes
- design.md, body diff for binary files: the file row now shows identical or differs by size and hash (round 2), where the earlier note said "not compared" - detail
- proposal.md "## Traceability": S1/AC-3 omits task 4.7 and S1/AC-6 omits task 4.5, both of which name these criteria in their "covers:" text (from verification.md, pass 1) - detail
- createDiffWorker.js is a separate module, because Jest cannot parse the `import.meta.url` of a Worker URL; the modal specs mock it. The design names diffWorker.js only - detail
- DiffRow.js (packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/DiffRow.js) is not in the paths of any task, but ResponseSection.js (task 4.3) renders through it; it was changed in pass 2 for the metric label under 4.3 - detail
- utils/compare/secretsForCompare.js (and its spec) is not in the paths of any task; it was created in an earlier pass to hold getCompareSecrets for the Timeline and is covered by S1/AC-4 - detail
- The pass 2 code commit 4950a77fb overwrote packages/bruno-app/src/utils/compare/secretsForCompare.spec.js; commit 1bc13b54f restores its three cases and adds the stability case - detail
