Status: updated
Step: Update
Schema: spec-driven
Pass: 2
Round: 2
Validation: passed (openspec validate response-schema-change-alerts --strict, CLI v2.4.2 at /workdir/tools/openspec/node_modules/.bin/openspec)
Open questions: 0

## Changed
- tasks.md 4.4: "Save as schema baseline" is shown on every response (no longer "enabled only for parseable JSON"), so the non-JSON message of the spec scenario can be shown when it is selected (A1).
- specs/baseline-storage/spec.md: new requirement "ZIP export includes the baselines" with its scenario (A2).
- proposal.md Traceability: ZIP export line naming the new requirement and task 5.2 (A2).
- tasks.md 5.2: names the ZIP export of `.schemas/` baseline files and its covers (A2).
- specs/schema-comparison/spec.md: restart scenario notes that the application restart is checked by hand in the test flow (A3).
- proposal.md Test Scope, "Left to the test flow": restart clears comparison results, listed as an application-restart check (A3).
- implementation.md: not present, nothing to reconcile.
