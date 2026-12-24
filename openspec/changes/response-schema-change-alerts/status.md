Status: findings
Step: Validate
Schema: spec-driven
Pass: 4
Round: 2
Validation: passed (openspec validate response-schema-change-alerts --strict, CLI v2.4.2 at /workdir/tools/openspec/node_modules/.bin/openspec); openspec status: all four artifacts done
Findings: 1 blocking, 4 minor
Open questions: 0

## Findings
- A1 [BLOCKING] Export gate after delete is inconsistent. design.md D12 gates the export on the in-memory status `changed` alone; tasks.md 5.1 gates on "a baseline whose in-session status is changed"; the schema-baseline delete scenario says only that the file is removed and the request is no longer compared, and does not clear the in-session `changed` result (tasks 4.1 and 4.8 do not clear it either). After a delete, the pre-export warning could still list the request, but BA EC-4 says a request without a baseline is not listed. Fix: state in the delete scenario that the in-session result is cleared, and make D12 and 5.1 both require a baseline and status `changed`.
- A2 [MINOR] ZIP inclusion of `.schemas/` is traced only to task 5.2, whose paths are renderer files. The inclusion comes from the existing folder walk in packages/bruno-electron/src/ipc/collection.js, and no task or test proves it. Fix: name an electron test for the ZIP walk, or write in Test Scope that no change is needed and where it is checked.
- A3 [MINOR] Tasks 2.7, 4.5 and 6.1 name no AC ref in their covers list (they name requirements or documentation only). Their behaviour is traced in the Traceability section. Fix: add the AC refs (2.7 S3/AC-9, 4.5 S3/AC-1 and S3/AC-5), or state that 6.1 is not an AC task.
- A4 [MINOR] BA Non-Functional "Scalability" (hundreds of baselines without slowing collection loading) has no requirement, no Clarification and no line under "Left to the test flow". Fix: add it to Test Scope as a performance check left to the test flow.
- A5 [MINOR] Proposal Impact names no CLI test file and no store spec. Missing: packages/bruno-cli/tests/utils/collection-schemas.spec.js (task 3.1) and packages/bruno-app/src/providers/ReduxStore/slices/collections/schema-baseline.spec.js (task 4.1). Fix: name them in Impact.

## Notes
- The exploration still places the item response at slices/collections/index.js:3622; that is the runner reducer. The response-pane reducer sets it at line 694, as the proposal says (verified).
- Where the BA task differs from the proposal (EC-2, EC-3, array rules, runner, target repository, save action on non-JSON), the Clarifications settle it per reviewer proposal pass 1 Q1 B; these are not findings.
