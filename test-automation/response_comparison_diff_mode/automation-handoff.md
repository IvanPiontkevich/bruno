Status: incomplete

# Automation handoff: Response Comparison (Diff Mode)

Story: response_comparison_diff_mode | Docs repository: https://github.com/IvanPiontkevich/bruno | Story branch: response_comparison_diff_mode | Story merge request: https://github.com/IvanPiontkevich/bruno/pull/2
Docs ref checked on origin: ea6ecd639 | Target main: 1e350cec9 | Test plan: test-plan/response_comparison_diff_mode/test-plan.md (Status: approved)

## Summary

- 36 automated test cases (TC-001 to TC-036) are on origin: 32 Jest (jsdom) and 4 Playwright (Electron).
- No test was run in this step. "Runnable now" below says what is known from earlier passes.
- Status is incomplete: TC-005 fails at runtime, and the four Playwright tests have never been run.

## Tests

Source: test-plan/response_comparison_diff_mode/traceability-matrix.md, "Automated test" column. Paths are relative to the bruno repository root.

| TC | Tool | Test (file::title) | Runnable now |
|---|---|---|---|
| TC-001 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareRuns/index.spec.js::S1/AC-1 is enabled only when two runs can be compared` | Yes, command below; not run in this step |
| TC-002 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareRuns/index.spec.js::S1/AC-1 is disabled with the selection tooltip for one selection` | Yes, command below; not run in this step |
| TC-003 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareRuns/index.spec.js::S1/AC-1 shows that runs of different requests cannot be compared` | Yes, command below; not run in this step |
| TC-004 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/TimelineItem/RowMenu/index.spec.js::S1/AC-1 lists the runs of the same request and opens a diff with the chosen one` | Yes, command below; not run in this step |
| TC-005 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/index.spec.js::Inline layout, Show only changes and Ignore whitespace can be set in the Diff view` | Yes, but fails at runtime (see Known failures) |
| TC-006 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/index.spec.js::S1/AC-2 swaps the A and B labels` | Yes, command below; not run in this step |
| TC-007 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/RequestSection.spec.js::S1/AC-2 highlights a changed query parameter row and leaves the unchanged row unhighlighted` | Yes, command below; not run in this step |
| TC-008 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/RequestSection.spec.js::S1/AC-2 shows a changed request method with both values` | Yes, command below; not run in this step |
| TC-009 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/index.spec.js::S1/AC-2 shows No differences found for identical runs` | Yes, command below; not run in this step |
| TC-010 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/RequestSection.spec.js::S1/AC-2 counts a changed query parameter once and shows it as changed` | Yes, command below; not run in this step |
| TC-011 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/RequestSection.spec.js::header names are compared case-insensitively and header values are not` | Yes, command below; not run in this step |
| TC-012 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/RequestSection.spec.js::A repeated query parameter is compared by its position among the same names` | Yes, command below; not run in this step |
| TC-013 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/BodyDiff.spec.js::S1/AC-3 ignores object key order in a JSON comparison` | Yes, command below; not run in this step |
| TC-014 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/BodyDiff.spec.js::S1/AC-3 reports each moved array element with its array path` | Yes, command below; not run in this step |
| TC-015 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/BodyDiff.spec.js::S1/AC-3 shows No differences found for each body block without changes` | Yes, command below; not run in this step |
| TC-016 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/BodyDiff.spec.js::S1/AC-3 hides unchanged lines with Show only changes` | Yes, command below; not run in this step |
| TC-017 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/ResponseSection.spec.js::A JSON body against an HTML body falls back to a text diff` | Yes, command below; not run in this step |
| TC-018 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/RequestSection.spec.js::S1/AC-4 shows two different Authorization values as changed without their raw values in the DOM` | Yes, command below; not run in this step |
| TC-019 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/BodyDiff.spec.js::S1/AC-4 shows masked body values from the diff model` | Yes, command below; not run in this step |
| TC-020 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/index.spec.js::S1/AC-4 masks a secret value in a body` | Yes, command below; not run in this step |
| TC-021 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/RequestSection.spec.js::S1/AC-4 shows a masked query parameter in the URL without its raw value` | Yes, command below; not run in this step |
| TC-022 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/Redaction.spec.js::S1/AC-4 shows a secret shorter than four characters without value masking` | Yes, command below; not run in this step |
| TC-023 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/Redaction.spec.js::S1/AC-4 shows a secret changed since the run without value masking` | Yes, command below; not run in this step |
| TC-024 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/Redaction.spec.js::S1/AC-4 shows a secret removed from the environment without value masking` | Yes, command below; not run in this step |
| TC-025 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/Redaction.spec.js::S1/AC-4 keeps the key name next to a masked value` | Yes, command below; not run in this step |
| TC-026 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/Redaction.spec.js::S1/AC-4 marks a form password field as changed by name without its values` | Yes, command below; not run in this step |
| TC-027 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/ResponseSection.spec.js::S1/AC-5 lists a failed run error as changed in the response section` | Yes, command below; not run in this step |
| TC-028 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/Notice.spec.js::S1/AC-5 shows a cancelled run as failed in the notice` | Yes, command below; not run in this step |
| TC-029 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/index.spec.js::S1/AC-6 shows a progress indicator until the comparison is done` | Yes, command below; not run in this step |
| TC-030 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/Notice.spec.js::S1/AC-6 compares a 6 MB body as text only and shows the large body notice` | Yes, command below; not run in this step |
| TC-031 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/Notice.spec.js::An invalid JSON body falls back to a text diff without an error, and a diff failure does not crash the view` | Yes, command below; not run in this step |
| TC-032 | Jest (jsdom) | `packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/Notice.spec.js::a run deleted while the Diff view is open shows a notice and no crash` | Yes, command below; not run in this step |
| TC-033 | Playwright (Electron) | `tests/response/compare-diff-performance.spec.ts::A diff of bodies up to 1 MB renders in under 1 s (p95)` | No: Electron run not done; `--list` fails (lodash-es ESM error) |
| TC-034 | Playwright (Electron) | `tests/response/compare-diff-performance.spec.ts::A diff of bodies up to 5 MB renders in under 3 s and the window keeps responding` | No: Electron run not done; `--list` fails (lodash-es ESM error) |
| TC-035 | Playwright (Electron) | `tests/response/compare-diff-performance.spec.ts::Scrolling and change navigation keep at least 50 FPS for up to 10 000 lines` | No: Electron run not done; `--list` fails (lodash-es ESM error) |
| TC-036 | Playwright (Electron) | `tests/response/compare-diff-performance.spec.ts::A timeline of 1000 runs still opens the Diff view when two runs are compared` | No: Electron run not done; `--list` fails (lodash-es ESM error) |

## Commands

- One Jest test: `cd packages/bruno-app && npx jest <spec file> --testNamePattern '<title>' --runInBand`
- All Jest specs of the feature: `cd packages/bruno-app && npx jest src/components/ResponsePane/Timeline --runInBand`
- Playwright: `npx playwright test tests/response/compare-diff-performance.spec.ts --project=default` (config: playwright.config.ts; the performance spec lies under testDir ./tests).
- Lint of the Playwright spec: `npx eslint --no-fix tests/response/compare-diff-performance.spec.ts`

## Traceability

- Matrix: 49 rows. Every row that has a test case names a test on origin with its exact title.
- Not covered (no test, from the matrix's "Not covered" section): AC-032, REQ-009, NFR-006, TR-004, REG-001 to REG-008, RISK-001, RISK-003, RISK-004, RISK-007, NFR-007.
- AC-032 to AC-034 and REQ-009 lack a test-case id in the matrix; they are unit-level or not covered as the matrix records.

## Needs

- Installed dependencies in the bruno clone (npm install). Not checked in this step.
- Jest: jsdom environment, provided by packages/bruno-app (jest-environment-jsdom).
- Playwright: Electron binaries and a display. `npx playwright test --list` on the performance spec currently fails with a lodash-es ESM error, so the spec cannot be listed yet.
- TC-033 to TC-036 use the request URL /api/large-payload?size=1024. The server route for it is not verified on origin in this step.

## Known failures

- TC-005 ("Inline layout, Show only changes and Ignore whitespace can be set in the Diff view"): fails at runtime, a TypeError at packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/BodyDiff.js:140 when "Show only changes" is ticked. This is a product code defect; the test is not changed for it.
- Commit 6bd9a0de5 is titled "automated test 27/36" but contains TC-028 (Notice.spec.js). The queue count at that point was 29/36. A person decided to keep the commit as it is.
- TC-033 to TC-036 (Playwright) have never been run. The targets (1 s p95 for 1 MB, 3 s for 5 MB, 50 FPS for 10 000 lines, 1000-run timeline) are unverified.

## Decisions taken by a person

- Component-level reuse for TC-001 and similar cases: Option A.
- Performance URL: /api/large-payload, not /items.
- The blank descriptions of REG-001 to REG-008 in the Item IDs list are accepted; the test plan is not rewritten for them.

## Gaps

- Blank regression descriptions: REG-001 to REG-008 have no description in the test plan's Item IDs list.
- TC-036 asserts only that the Diff view opens, not that the timeline "stays responsive" as its expected result says.
- No test covers the items in "Not covered" above.

## Next step

- Auto Tests Run: run the Jest commands above for TC-001 to TC-032; triage TC-005.
- Run TC-033 to TC-036 under Electron after the lodash-es error is fixed.
