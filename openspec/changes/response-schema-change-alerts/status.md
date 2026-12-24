Status: findings
Step: Validate
Schema: spec-driven
Pass: 3
Round: 2
Validation: passed (openspec validate response-schema-change-alerts --strict, CLI v2.4.2 at /workdir/tools/openspec/node_modules/.bin/openspec); openspec status: all four artifacts done
Findings: 1 blocking, 4 minor

## Findings
- [BLOCKING] A1: tasks.md 4.4 (and the spec scenario "saving from a non-JSON response is refused") shows "Save as schema baseline" on every response, but the BA task's Validation section says the action "is enabled only when the current response has a parseable JSON body". No Clarification in proposal.md records that the BA rule is overridden. Fix: add a Clarification (Source: BA task Validation, reviewer Q1 rule "the proposal wins") stating the action is shown on every response and the JSON message is shown on selection, or keep the action disabled for non-JSON and drop the on-selection message scenario.
- [MINOR] A2: FR-4 "remove them again" (BA UI action "Remove from ignore list") has no requirement or scenario in schema-comparison; tasks 4.8 names "manage the ignore list" and S3/AC-4 traces only adding. Fix: add a scenario "removing an ignored path" to the ignore paths requirement.
- [MINOR] A3: the spec scenario "replacing an existing baseline asks first" (BR-1, schema-baseline) has no task line that names the replace confirmation; task 4.4 says only "confirmation message on save". Fix: name the replace confirmation in 4.4.
- [MINOR] A4: proposal.md Impact does not name `packages/bruno-app/src/providers/ReduxStore/index.js`, which task 4.2 edits to register the middleware. Fix: add it to the bruno-app Impact line.
- [MINOR] A5: BA non-functional requirements "comparison runs asynchronously for larger responses" and "a failure in inference or comparison never prevents a request from executing or its response from being displayed" have no requirement, scenario or task, and no Clarification says they are left out. Fix: add a requirement with a scenario or a Clarification saying why not.

## Notes
- The BA task's "Remove from ignore list" and security notes (response content is untrusted input) are covered only by A2 and the design; the proposal does not list the path check in validatePathIsInsideCollection as a requirement. Not a finding: it is implementation detail in design D6.
- bruno-cli tests (task 3.1) have no separate "Test limits" line in the execution profile; the generic Package test command applies. The profile lists no bruno-cli command for this change.
- Gap-4 stale references in the BA task (MR !6, MR !4) are kept as written, as the reviewer decided.
