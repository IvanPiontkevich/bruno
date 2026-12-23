Pass: 2
Reviewed test cases pass: 2
Fixed: 11
Open: 0

## Fixed
- TC-002: Test action update, though every Test check line names its assertion → set to reuse
- TC-004: expected result said run 1 and run 2 are excluded from a list of two → the list shows run 1 and run 2, not run 3
- TC-005: "Ignore whitespace" expected result has no spec or analysis line → Assumed line added, Question Q1
- TC-018: AC-026 in Covers had no Spec ID after it → S1/AC-4 added
- TC-022: expected sentence about a "password" key that the data does not contain → removed
- TC-028: status "Cancelled" is only a gRPC label (Sources pointed to a gRPC file) → expected result uses the failed-run notice of Notice.js:6; Sources corrected
- TC-029: steps clicked Compare Runs on the runs → precondition SU-01, then one click on Compare Runs
- TC-030: expected notice paraphrased → exact notice text of Notice.js:4
- TC-031: expected notice paraphrased → exact notice text of Notice.js:8
- TC-036: "stays responsive" has no spec number → Assumed line added, Question Q2
- test-plan.md and coverage-report.md: counts rebuilt (UI reuse 5, update 9); Assumptions lists TC-005 and TC-036

## Open
- none

## Checks
See coverage-report.md "## Checks": all counts 0 or "matches".
