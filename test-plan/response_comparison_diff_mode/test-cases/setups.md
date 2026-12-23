# Setups: response_comparison_diff_mode

Story: https://github.com/IvanPiontkevich/bruno/issues/1
Spec at: 9262acf323eef84cdb3f8399d1f0de5f411737cd

## SU-01: Two runs of one request are selected in the Timeline

Preconditions:
- The Timeline holds runs of "GET http://localhost:8081/items" (run 1 and run 2 at least).

Steps:
1. Tick "Select run to compare" on run 1.
2. Tick "Select run to compare" on run 2.

Sources:
- "Select run to compare": packages/bruno-app/src/components/ResponsePane/Timeline/TimelineItem/SelectRun/index.js:6

## SU-02: The Diff view is open for two selected runs

Preconditions:
- Setup SU-01 done (two runs of the same request selected).

Steps:
1. Click "Compare Runs" in the Timeline toolbar.
2. Wait until the summary or the progress text is shown.

Sources:
- "Compare Runs": packages/bruno-app/src/components/ResponsePane/Timeline/CompareRuns/index.js:20
