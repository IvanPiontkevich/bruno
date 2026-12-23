# Test Execution Report

- Run label: 8313940b-25b2-4e7f-a36d-484f3141ceb5
- Feature: response_comparison_diff_mode (Response Comparison, Diff Mode)
- Start: 2026-12-23T14:52:08Z (run.md)
- End: Jest suite finished about 14:55Z (Jest reported 99.9 s, started 14:53Z). Playwright suite not started. Report written 2026-12-23T14:59Z.
- Environment: none (no deployed environment given; Jest runs locally)
- Base URL: none
- Authorization scope: none given. Jest unit/UI suite run locally only. The Playwright performance spec was not authorized and not run.
- Repository: IvanPiontkevich/bruno, ref response_comparison_diff_mode, commit da3bca5b142b860c0f7f45d32e8d606e43139b97 (detached HEAD in the clone at /workdir/repositories/bruno, clean)
- Test plan, test cases and matrix: branch response_comparison_diff_mode at da3bca5b, folder test-plan/response_comparison_diff_mode/ (test-plan.md status approved, test-cases/TC-001.md to TC-036.md, traceability-matrix.md)
- Hand-off: test-automation/response_comparison_diff_mode/automation-handoff.md on the story branch (docs ref ea6ecd639, older than da3bca5b; the matrix on da3bca5b was used where they differ)
- Story merge request: https://github.com/IvanPiontkevich/bruno/pull/2

## Summary

Overall status: FAIL. Of 36 planned test cases, 31 passed, 1 failed and 4 were not run; 0 were blocked. The failure is TC-005 (Display mode and filters in the Diff view): the Jest test throws a TypeError at `CompareDiff/BodyDiff.js:140` (reading `key` of undefined in `computeItemKey`), which is a product defect. The four E2E performance cases (TC-033 to TC-036) were not run because no environment or authorization was given.

This is the result of one run of the existing automated tests on commit da3bca5b. It is not a guarantee about untested behavior. Several requirements have no test case at all (see Coverage Gaps).

## Traceability Results

Jest results are per test title. The Jest summary reports 1 failed of 84 tests, and the only named failure is TC-005's test, so the other Jest titles are recorded as passed; no per-title listing was produced. Test-plan ID is the plan's own identifier (the plan has no per-case IDs, so it is shown as `test-plan`).

| Test plan | Test case | Requirement / AC ID | Test ID or path | Result | Reason | Evidence |
|---|---|---|---|---|---|---|
| test-plan | TC-001 | AC-001, REQ-001 | CompareRuns/index.spec.js::S1/AC-1 is enabled only when two runs can be compared | passed | file passed | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-002 | AC-002 | CompareRuns/index.spec.js::S1/AC-1 is disabled with the selection tooltip for one selection | passed | file passed | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-003 | AC-003 | CompareRuns/index.spec.js::S1/AC-1 shows that runs of different requests cannot be compared | passed | file passed | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-004 | AC-004 | TimelineItem/RowMenu/index.spec.js::S1/AC-1 lists the runs of the same request and opens a diff with the chosen one | passed | file passed | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-005 | AC-005, REQ-002 | CompareDiff/index.spec.js::Inline layout, Show only changes and Ignore whitespace can be set in the Diff view | failed | TypeError: Cannot read properties of undefined (reading 'key') at CompareDiff/BodyDiff.js:140 | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log, output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/README.md |
| test-plan | TC-006 | AC-006 | CompareDiff/index.spec.js::S1/AC-2 swaps the A and B labels | passed | file-level and Jest total (1 failure only) | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-007 | AC-007, REQ-003, RISK-008 | CompareDiff/RequestSection.spec.js::S1/AC-2 highlights a changed query parameter row and leaves the unchanged row unhighlighted | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-008 | AC-008, REQ-003 | CompareDiff/RequestSection.spec.js::S1/AC-2 shows a changed request method with both values | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-009 | AC-009 | CompareDiff/index.spec.js::S1/AC-2 shows No differences found for identical runs | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-010 | AC-010 | CompareDiff/RequestSection.spec.js::S1/AC-2 counts a changed query parameter once and shows it as changed | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-011 | AC-011, BR-4, REQ-003 | CompareDiff/RequestSection.spec.js::header names are compared case-insensitively and header values are not | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-012 | AC-012, REQ-003 | CompareDiff/RequestSection.spec.js::A repeated query parameter is compared by its position among the same names | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-013 | AC-013, REQ-004 | CompareDiff/BodyDiff.spec.js::S1/AC-3 ignores object key order in a JSON comparison | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-014 | AC-014 | CompareDiff/BodyDiff.spec.js::S1/AC-3 reports each moved array element with its array path | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-015 | AC-015, REQ-004 | CompareDiff/BodyDiff.spec.js::S1/AC-3 shows No differences found for each body block without changes | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-016 | AC-016 | CompareDiff/BodyDiff.spec.js::S1/AC-3 hides unchanged lines with Show only changes | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-017 | AC-017, EC-2, REQ-004 | CompareDiff/ResponseSection.spec.js::A JSON body against an HTML body falls back to a text diff | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-018 | AC-018, AC-026, TR-001, REQ-005 | CompareDiff/RequestSection.spec.js::S1/AC-4 shows two different Authorization values as changed without their raw values in the DOM | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-019 | AC-019, REQ-006 | CompareDiff/BodyDiff.spec.js::S1/AC-4 shows masked body values from the diff model | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-020 | AC-020 | CompareDiff/index.spec.js::S1/AC-4 masks a secret value in a body | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-021 | AC-021, REQ-005 | CompareDiff/RequestSection.spec.js::S1/AC-4 shows a masked query parameter in the URL without its raw value | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-022 | AC-022, TR-002, RISK-006 | CompareDiff/Redaction.spec.js::S1/AC-4 shows a secret shorter than four characters without value masking | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-023 | AC-023, RISK-005 | CompareDiff/Redaction.spec.js::S1/AC-4 shows a secret changed since the run without value masking | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-024 | AC-024 | CompareDiff/Redaction.spec.js::S1/AC-4 shows a secret removed from the environment without value masking | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-025 | AC-025 | CompareDiff/Redaction.spec.js::S1/AC-4 keeps the key name next to a masked value | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-026 | AC-027, REQ-006 | CompareDiff/Redaction.spec.js::S1/AC-4 marks a form password field as changed by name without its values | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-027 | AC-028, REQ-007 | CompareDiff/ResponseSection.spec.js::S1/AC-5 lists a failed run error as changed in the response section | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-028 | AC-029 | CompareDiff/Notice.spec.js::S1/AC-5 shows a cancelled run as failed in the notice | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-029 | AC-030, REQ-008, TR-003 | CompareDiff/index.spec.js::S1/AC-6 shows a progress indicator until the comparison is done | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-030 | AC-031 | CompareDiff/Notice.spec.js::S1/AC-6 compares a 6 MB body as text only and shows the large body notice | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-031 | AC-033, REQ-010, NFR-004, NFR-005 | CompareDiff/Notice.spec.js::An invalid JSON body falls back to a text diff without an error, and a diff failure does not crash the view | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-032 | AC-034 | CompareDiff/Notice.spec.js::a run deleted while the Diff view is open shows a notice and no crash | passed | Jest total | output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log |
| test-plan | TC-033 | NFR-001, RISK-002 | tests/response/compare-diff-performance.spec.ts::A diff of bodies up to 1 MB renders in under 1 s (p95) | not run | no environment given; performance test not named in any authorization | none |
| test-plan | TC-034 | NFR-002, RISK-002 | tests/response/compare-diff-performance.spec.ts::A diff of bodies up to 5 MB renders in under 3 s and the window keeps responding | not run | same as TC-033 | none |
| test-plan | TC-035 | NFR-003, RISK-002 | tests/response/compare-diff-performance.spec.ts::Scrolling and change navigation keep at least 50 FPS for up to 10 000 lines | not run | same as TC-033 | none |
| test-plan | TC-036 | NFR-008, RISK-002 | tests/response/compare-diff-performance.spec.ts::A timeline of 1000 runs still opens the Diff view when two runs are compared | not run | same as TC-033 | none |

Unmapped items (no test case): AC-032, REQ-009, NFR-006, TR-004, REG-001 to REG-008, RISK-001, RISK-003, RISK-004, RISK-007, NFR-007. The matrix lists these as "Not covered" with the reasons in the Coverage Gaps section.

Multiply mapped items: RISK-002 maps to TC-033, TC-034, TC-035 and TC-036. TC-018 covers AC-018, AC-026 and TR-001; TC-022 covers AC-022, TR-002 and RISK-006; TC-031 covers AC-033, NFR-004 and NFR-005. These are reported as the matrix states them.

## Failed, Blocked and Not-Run Tests

**TC-005: Display mode and filters can be changed in the Diff view (failed)**
- Expected: display mode and "Show only changes" / "Ignore whitespace" controls can be set in the Diff view (AC-005, REQ-002). The plan assumes "Ignore whitespace" hides whitespace-only differences (test-plan Q1).
- Observed: the Jest test "Inline layout, Show only changes and Ignore whitespace can be set in the Diff view" (CompareDiff/index.spec.js, line 96 click) throws `TypeError: Cannot read properties of undefined (reading 'key')` at `CompareDiff/BodyDiff.js:140`, inside `computeItemKey`. This is a product defect. No product code was changed in this run.
- Evidence: output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log, output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/README.md.
- Reason: product defect, not a test setup problem.

**TC-033, TC-034, TC-035, TC-036: Performance cases (not run)**
- Expected: diff of 1 MB renders under 1 s (p95); 5 MB under 3 s and the window keeps responding; scrolling at 50 FPS for up to 10 000 lines; a 1000-run timeline still opens the Diff view (NFR-001, NFR-002, NFR-003, NFR-008).
- Observed: nothing was run.
- Reason: no environment was given (Environment: none) and no Authorization names the Playwright performance spec, so it was not started. The spec also failed `--list` with a lodash-es ESM error in the hand-off, which has not been rechecked.
- Evidence: none.

## Coverage Gaps

- Planned tests without cases: none. All 36 test cases exist.
- Cases without matrix links: none. TC-001 to TC-036 all appear in the matrix.
- Matrix items without a test (matrix "Not covered"): AC-032 (read-only diff), REQ-009 (local, read-only), NFR-006 (error logs record no body content), TR-004 (shared redaction rules, unit level), REG-001 to REG-008, RISK-001 (analytics, blocked: no code), RISK-003 (packaged build CSP), RISK-004 (shared rules change), RISK-007 (header names in history), NFR-007 (analytics events, untestable).
- REG-001 to REG-008 have blank descriptions in the test plan Item IDs list.
- Test-plan coverage is partly unverified: the matrix maps AC-033 to TC-031 and AC-034 to TC-032; the hand-off says AC-032 to AC-034 have no case ID. The matrix was used.
- TC-036's expected result says the timeline "stays responsive", but its test only asserts that the Diff view opens (see run.md).
- The Playwright spec uses `/api/large-payload`; the server route was not verified on the branch.
- Gaps from run.md: all listed above and in the test plan's open questions (Q1 TC-005 whitespace meaning, Q2 TC-036 timing threshold).

## Run Details

- Suite: jest-timeline. Repository IvanPiontkevich/bruno, ref response_comparison_diff_mode, commit da3bca5b142b860c0f7f45d32e8d606e43139b97.
  - Command: `cd packages/bruno-app && npx jest src/components/ResponsePane/Timeline --runInBand`
  - Result: 17 spec files, 84 tests, 83 passed, 1 failed. Log: output/auto-tests/8313940b-25b2-4e7f-a36d-484f3141ceb5/evidence/jest-timeline/jest-output.log.
- Suite: playwright-compare-diff-performance. Repository IvanPiontkevich/bruno, same ref. Path tests/response/compare-diff-performance.spec.ts. Command `npx playwright test tests/response/compare-diff-performance.spec.ts --project=default`. Not run.
- Setup before the Jest run (no product or test file changed; `git status` clean):
  - `npm ci --ignore-scripts` at repo root
  - `npm rebuild canvas`
  - `npm run build -w @usebruno/common` (dist output needed by the tests)
- Setup errors: none recorded in the run comments.
- Credentials: none used.
