# Test cases log

## Pass 1

- Added: TC-001 to TC-036 (see test-cases/), setups SU-01 and SU-02 (test-cases/setups.md).
- Changed: none (first pass).
- Withdrawn: none.
- Merged: AC-026 into TC-018 (same DOM check, same preconditions).
- Not covered: REG-001 (existing Timeline row suite, not walked by a case this pass)
- Not covered: REG-002 (unit-level regression, no case in this pass)
- Not covered: REG-003 (existing runner timeline suite, not walked by a case this pass)
- Not covered: REG-004 (existing request/response E2E suite, not walked by a case this pass)
- Not covered: REG-005 (existing request/response E2E suite, not walked by a case this pass)
- Not covered: REG-006 (existing request/response E2E suite, not walked by a case this pass)
- Not covered: REG-007 (unit-level regression, no case in this pass)
- Not covered: REG-008 (unit-level regression, no case in this pass)
- Not covered: RISK-001 (blocked: NFR-007 analytics events have no code)
- Not covered: RISK-003 (needs the packaged build under CSP, not in the environment needs)
- Not covered: RISK-004 (unit level, TR-004)
- Not covered: RISK-007 (history rows, covered by no case in this pass)
- Not covered: AC-032 (unit level, no case)
- Not covered: REQ-009 (unit level, no case)
- Not covered: NFR-006 (unit level, no case)
- Not covered: TR-004 (unit level, existing electron test)
- Not covered: NFR-007 (blocked: no analytics code on the story branch)
- Question: none

## Pass 2

- Changed: TC-002 Test action update → reuse (every Test check line names its assertion).
- Changed: TC-004 expected result (the list shows run 1 and run 2, not run 3; the old text excluded run 1 and run 2 at once).
- Changed: TC-005 Assumed for "Ignore whitespace" (no specification line), Disputed Q1.
- Changed: TC-018 Covers gives the Spec ID S1/AC-4 after AC-026.
- Changed: TC-022 removed the password sentence (no key of that name in the data).
- Changed: TC-028 expected result and Sources: the "Cancelled" label exists only for gRPC runs; an HTTP cancelled run is shown with the failed-run notice text (Notice.js:6).
- Changed: TC-029 precondition and steps: SU-01, then click "Compare Runs" (the old steps clicked the Compare Runs action twice).
- Changed: TC-030 expected result quotes the notice text of Notice.js:4.
- Changed: TC-031 expected result quotes the invalid-JSON notice text of Notice.js:8.
- Changed: TC-036 Assumed that the "does not slow" target has no number, Disputed Q2.
- Question: Q1: is "Ignore whitespace" meant to hide whitespace-only differences? Default: yes (the label's meaning). cases: TC-005
- Question: Q2: what counts as "does not slow the timeline" for 1000 runs? Default: the Diff view opens with no timing measured. cases: TC-036
- Withdrawn: none.
- Not covered: unchanged from Pass 1 (REG-001 to REG-008, RISK-001, RISK-003, RISK-004, RISK-007, AC-032, REQ-009, NFR-006, NFR-007, TR-004).
