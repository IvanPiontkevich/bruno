# Test plan: Response Comparison (Diff Mode)

Status: approved
Story: response_comparison_diff_mode
Spec at: 9262acf323eef84cdb3f8399d1f0de5f411737cd
Test cases pass: 2

## Scope

The Timeline compare feature of the bruno app: selecting two runs, the Compare runs diff view, masking, and large or failed bodies. Elements covered by this plan:

- EL-01: changed or added element, see analysis.md "## Elements"
- EL-02: changed or added element, see analysis.md "## Elements"
- EL-03: changed or added element, see analysis.md "## Elements"
- EL-04: changed or added element, see analysis.md "## Elements"
- EL-05: changed or added element, see analysis.md "## Elements"
- EL-06: changed or added element, see analysis.md "## Elements"
- EL-07: changed or added element, see analysis.md "## Elements"
- EL-08: changed or added element, see analysis.md "## Elements"
- EL-09: changed or added element, see analysis.md "## Elements"
- EL-10: changed or added element, see analysis.md "## Elements"
- EL-11: changed or added element, see analysis.md "## Elements"
- EL-12: changed or added element, see analysis.md "## Elements"
- EL-13: changed or added element, see analysis.md "## Elements"
- EL-14: changed or added element, see analysis.md "## Elements"
- EL-15: changed or added element, see analysis.md "## Elements"
- EL-16: changed or added element, see analysis.md "## Elements"
- EL-17: changed or added element, see analysis.md "## Elements"
- EL-18: changed or added element, see analysis.md "## Elements"
- EL-19: changed or added element, see analysis.md "## Elements"
- EL-20: changed or added element, see analysis.md "## Elements"
- EL-21: changed or added element, see analysis.md "## Elements"
- EL-22: changed or added element, see analysis.md "## Elements"
- EL-23: changed or added element, see analysis.md "## Elements"
- EL-24: changed or added element, see analysis.md "## Elements"
- EL-25: changed or added element, see analysis.md "## Elements"
- EL-26: changed or added element, see analysis.md "## Elements"

Acceptance criteria AC-001, AC-002, AC-003, AC-004, AC-005, AC-006, AC-007, AC-008, AC-009, AC-010, AC-011, AC-012, AC-013, AC-014, AC-015, AC-016, AC-017, AC-018, AC-019, AC-020, AC-021, AC-022, AC-023, AC-024, AC-025, AC-026, AC-027, AC-028, AC-029, AC-030, AC-031, AC-032, AC-033, AC-034; requirements REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-006, REQ-007, REQ-008, REQ-009, REQ-010; NFR NFR-001, NFR-002, NFR-003, NFR-004, NFR-005, NFR-006, NFR-007, NFR-008; TR TR-001, TR-002, TR-003, TR-004; regression targets REG-001, REG-002, REG-003, REG-004, REG-005, REG-006, REG-007, REG-008; risks RISK-001, RISK-002, RISK-003, RISK-004, RISK-005, RISK-006, RISK-007, RISK-008 are listed in traceability-matrix.md.

## Coverage

| Items | Total | Testable | Covered by test cases | Unit level | Manual | Covered elsewhere | Blocked | Untestable | Not covered (explained) | Not covered (unexplained) |
|---|---|---|---|---|---|---|---|---|---|---|
| Acceptance criteria | 34 | 34 | 33 | 0 | 0 | 0 | 0 | 0 | 1 | 0 |
| Functional requirements | 10 | 10 | 9 | 0 | 0 | 0 | 0 | 0 | 1 | 0 |
| Non-functional requirements | 8 | 7 | 6 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| Technical requirements | 4 | 4 | 3 | 0 | 0 | 0 | 0 | 0 | 1 | 0 |
| Regression targets | 8 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 8 | 0 |
| Risks | 8 | 8 | 4 | 0 | 0 | 0 | 0 | 0 | 4 | 0 |

## Automation scope

| Level | Tool | Repository | Tooling | P1 | P2 | P3 | Total | Not runnable now | Reuse | Update | New |
|---|---|---|---|---|---|---|---|---|---|---|---|
| UI | Jest (DOM, jsdom) with @testing-library/react | bruno | established | 16 | 16 | 0 | 32 | 0 | 5 | 9 | 18 |
| E2E | Playwright (Electron) | bruno | established | 0 | 4 | 0 | 4 | 0 | 0 | 0 | 4 |

## Approach

- Positive and negative behaviour of the Timeline and diff view is tested at UI level with Jest and jsdom; existing UI tests are reused or updated where they already assert the expected result.
- Large-body timing, scrolling and history size are tested at E2E level with Playwright (Electron), see TC-033, TC-034, TC-035, TC-036.
- AC-032 (read-only diff): Unit level, Jest (node) on the engine; no case in this pass.
- REQ-009: Unit level, Jest (node); no case in this pass.
- NFR-006: Unit level, Jest (node); no case in this pass.
- TR-004: Unit level, Jest (node); existing unit test, no case in this pass.
- NFR-007 (analytics events): Blocked. No analytics code exists on the story branch, so no case is written.

## Test environment and data needs

- Application served by npm run dev:web (playwright.config.ts) for E2E; Jest for UI and Unit.
- Local test server on port 8081 for the HTTP runs used as test data.
- Test data: runs of the same request, bodies of 1 MB, 5 MB and 10 000 lines, secrets "s3cret", "apiSecret".

## Entry and exit criteria

- Entry: the story branch builds and the UI and Unit suites start.
- Exit: every case in test-cases/ has a result in test-cases-log.md; no acceptance criterion is uncovered without a reason in coverage-report.md.

## Assumptions

- TC-005: Assumed: "Ignore whitespace" hides differences that are only whitespace (the label's meaning; the specification has no line for it)
- TC-036: Assumed: the specification gives no number for "does not slow"; the case checks that the Diff view opens with 1000 runs in the Timeline, and no timing is measured

## Risks

- RISK-001 (analytics events) is blocked: no code to test.
- RISK-002 (performance on large bodies) is covered by TC-033, TC-034, TC-035, TC-036 on the E2E level.

## Final status

- Decision: approved
- Reason: the specification is unchanged since 9262acf (no diff on the archived change). The plan has 36 test cases, 0 unexplained gaps, 0 existing tests missing, 0 Spec ID problems and 0 ID changes; the traceability and coverage checks pass. The two open questions are for review and do not block.
- Open questions for review: 2
- Disputed P1 cases: TC-005 (Q1)

## Questions for review

- Q1: Is "Ignore whitespace" meant to hide whitespace-only differences? The specification has no line for it; the plan follows the label's meaning (CompareDiff/index.js:60). Default taken: yes. Cases: TC-005 (P1)
- Q2: What counts as "does not slow the timeline" for 1000 runs? The specification gives no number. Default taken: the Diff view opens with 1000 runs in the Timeline and no timing is measured. Cases: TC-036 (P2)

## Open findings

- Coverage check "Sources notes: 6": quoted terms not found in the given files for TC-001, TC-002, TC-003, TC-010 ("tag") and TC-018 ("Authorization"). Does not block.
