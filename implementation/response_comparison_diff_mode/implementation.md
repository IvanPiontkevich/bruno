Status: implemented
Pass: 1
Round: 3
Progress: 25/25 tasks complete (round 3 rework: reviewer items built; no task line changed)

- 1.1 to 1.5: done (round 2) - bruno - d6434eebe
- 2.1 to 2.9: done (round 2) - bruno - d6434eebe, 2f0176c8b, bba9363b4, 4950a77fb
- 2.6: done, round 3 pass 1 extends masking - bruno - 308ba9900 (mask.js: placeholders for sensitive values, ancestor-aware jsonDiff, protectTree and protectText for invalid JSON, form and multiline multipart pairs)
- 2.3: done, round 3 pass 1 adds the edit limit - bruno - 308ba9900 (bodyDiff.js: DIFF_MAX_EDIT_LENGTH 5000, diffTextLines returns rows and limited)
- 4.4: done, round 3 pass 1 - bruno - 308ba9900 (BodyDiff.js: "No differences found" is not shown for a block with a "not compared" row)
- 4.2 and 4.3 (summary): done, round 3 pass 1 - bruno - 308ba9900 (Summary.js: "Body not compared" when the body is not compared; Notice.js: edit-limit notice; StyledWrapper.js: row colours for changed, added and removed rows)

Check: Quick Check of round 2 pass 2 passed; this pass ran the affected suites itself (see below).

Round 3 reviewer items built in pass 1 (code commit 308ba9900):
- AC-4 masking gaps, the four reported leaks: (a) a sensitive key whose value is an object or array now masks every nested value (jsonDiff passes a sensitive flag to children); (b) multiline multipart bodies mask the password part; (c) invalid or truncated JSON masks the value of a sensitive key up to the matching bracket or the end of the text (protectText); (d) form pair values under a sensitive name are masked in the diff rows. Statuses are computed on raw values through placeholders («r:{hash}»), and only the display maps them to <redacted>.
- AC-2 row colouring: changed, added and removed rows are coloured by data-status in StyledWrapper.js (metric rows keep their own style).
- "Not compared" body display: a body with zero changes and status "not compared" shows "Body not compared" in the summary, and no "No differences found" line for that block.
- Diff edit limit: diffLines is called with maxEditLength 5000; when exceeded, the rows fall back to an unaligned view and a "diffLimited" notice is shown (Notice.js).

Tests added first (failing before the code, then passing):
- utils/compare/jsonDiff.spec.js: token.value ancestor case.
- utils/compare/compareEntries.spec.js: form pairs with & and , in the value; multiline multipart password; invalid JSON with "token": ["x"]. The helper visible(rows) joins valueA and valueB, so quotes are not escaped.
- utils/compare/bodyDiff.spec.js: "diffTextLines limit" describe (own describe, not under compareBinary).
- Timeline/CompareDiff/BodyDiff.spec.js: the redacted body test expects the redacted text twice and "No differences found" once (response block only); the duplicate not-compared case is removed.

Builds, tests and lint run in this pass (Node 20.18.1, foreground, from the repository root):
- npm test --workspace=packages/bruno-app -- --runInBand src/utils/compare src/components/ResponsePane/Timeline/CompareDiff: 18 suites, 94 tests pass.
- npm test --workspace=packages/bruno-app -- --runInBand src/components/ResponsePane: 27 suites, 127 tests pass.
- eslint on the two folders: 0 errors.
- Not run: bruno-electron and bruno-common (no file changed there in this pass); the CSS colours have no unit test and were not checked in a browser.

## Remaining
None: every task is ticked and every reviewer item of round 3 is built.

## Resolved
- Round 2 pass 2 open items (implementation notes of 4950a77fb): built in round 2 pass 2 (bba9363b4, 4950a77fb).
- Round 3 reviewer items (parent task f01b6d4c): AC-4 masking gaps, AC-2 row colouring, "not compared" body display, diff edit limit notice: built in pass 1 (308ba9900).

## Artifact notes
- Code commit 308ba9900 "Tasks:" line lists 4.4, 4.5 and 4.6 as the round 3 tasks. Only 4.4 matches the change (body rows); the masking changes belong to 2.6 and the edit limit to 2.3, and the row colours to 4.2 and 4.3. The commit cannot be amended without a force push, so the mapping is recorded here - detail
