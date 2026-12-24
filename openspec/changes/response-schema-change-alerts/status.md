Status: findings
Step: Validate
Schema: spec-driven
Pass: 2
Round: 2
Validation: passed (openspec validate response-schema-change-alerts --strict --json, CLI v2.4.2 at /workdir/tools/openspec/node_modules/.bin/openspec; openspec status: 4 of 4 artifacts done, applyRequires tasks)
Findings: 1 blocking, 2 minor

## Findings
- A1 [BLOCKING] tasks.md 4.4 (and spec schema-baseline, scenario "saving from a non-JSON response is refused"): task 4.4 says the "Save as schema baseline" action is "enabled only for parseable JSON", yet the same line and the spec require that selecting it on a non-JSON response shows "Schema baseline can only be saved for JSON responses.". A disabled action cannot show that message. Fix: either keep the action enabled on every response and refuse non-JSON with the message (drop "enabled only for parseable JSON" from 4.4), or change the spec scenario to a disabled action with a tooltip; the spec and the task must say the same.
- A2 [MINOR] proposal.md Impact line 44 and design.md D11 say the ZIP export includes `.schemas/`, but no requirement, scenario or task states it (BA FR-7, persist with the collection). Fix: one scenario in baseline-storage ("ZIP export includes the baselines") with its test named under task 2.3 or 3.1, or leave it as a note.
- A3 [MINOR] specs/schema-comparison/spec.md, scenario "restart clears comparison results" (BR-7, EC-8): observable only after an app restart, and not listed under "Left to the test flow". Fix: say in the scenario that a fresh store starts with no schemaComparison (a store unit test, task 4.1), or list it under "Left to the test flow" as an application-restart check.

## Notes
- All nine acceptance criteria (S3/AC-1 to S3/AC-9) have a requirement, a scenario named with their AC ref, a task and a traceability line; no bare analyst ids remain; the reviewer's round-2 items (BR-5, corrupted baseline, write failure, FR-5, auditability, EC-6, completed-response rule, gRPC/WebSocket out of scope, moves, cloning, .yml and OpenAPI sync, docs task 6.1, the two minor items) are all addressed; no task is ticked; no "[NEEDS CLARIFICATION" marker.
- No main spec exists under openspec/specs/ and no other active change has a delta capability with these names; all four capabilities are new and ADDED only.
- Exploration BA Task Questions (Q1 to Q3, runner, arrays, EC-3 contradiction) are settled in the proposal's Clarifications; the design contains no :3622 reference.
