Status: implemented
Pass: 3
Round: 1
Progress: 25/25 tasks complete

- 1.1: done - bruno - d6434eebe
- 1.2: done - bruno - d6434eebe
- 1.3: done - bruno - d6434eebe
- 1.4: done - bruno - d6434eebe
- 1.5: done - bruno - d6434eebe
- 2.1: done - bruno - d6434eebe
- 2.2: done - bruno - d6434eebe
- 2.3: done - bruno - d6434eebe
- 2.4: done - bruno - d6434eebe
- 2.5: done - bruno - d6434eebe
- 2.6: done (fixed in pass 3: secret values now reach the modal) - bruno - d6434eebe, 2f0176c8b
- 2.7: done - bruno - bba9363b4
- 2.8: done (fixed in pass 3: the modal now runs the comparison in the worker) - bruno - d6434eebe, 2f0176c8b
- 2.9: done - bruno - d6434eebe
- 3.1: done (fixed in pass 3: the Timeline passes secret values to the modal) - bruno - bba9363b4, 2f0176c8b
- 3.2: done - bruno - bba9363b4
- 3.3: done - bruno - bba9363b4
- 3.4: done - bruno - bba9363b4
- 4.1: done (fixed in pass 3: progress indicator while comparing) - bruno - bba9363b4, 2f0176c8b
- 4.2: done - bruno - bba9363b4
- 4.3: done - bruno - bba9363b4
- 4.4: done - bruno - bba9363b4
- 4.5: done - bruno - bba9363b4
- 4.6: done - bruno - bba9363b4
- 4.7: done - bruno - bba9363b4

Check: verify pass 1 (538056278): C1 and C2 resolved in this pass; no pipeline result yet for 2f0176c8b.

Tests and build (packages/bruno-app, Node 20.18.1):
- Build: `npm run build --workspace=packages/bruno-app` passes; the worker is emitted as its own chunk and started with `new Worker(..., {type: "module"})`.
- Tests added: src/utils/compare/secretsForCompare.spec.js (S1/AC-4, three cases); src/components/ResponsePane/Timeline/CompareDiff/useCompareResult.spec.js (S1/AC-6, worker result and progress); src/components/ResponsePane/Timeline/CompareDiff/index.spec.js (S1/AC-4 secret value not in the body; S1/AC-6 progress indicator while comparing).
- Tests run: `npx jest --runInBand src/utils/compare src/components/ResponsePane/Timeline` passes: 25 suites, 104 tests (includes integration.spec.js, 3 tests).
- Lint: `eslint` on the changed files: 0 errors; 3 warnings, all in lines of Timeline/index.js this pass did not change (prefer-const at lines 35 and 43, react-hooks at line 70).
- Not run: no end-to-end or UI automation tests (out of scope for the story flow).

## Resolved
- Verify pass 1 C1 (secret values not passed to the diff modal, Timeline/index.js:214): fixed in 2f0176c8b. Timeline computes the secret values with getCompareSecrets (utils/compare/secretsForCompare.js) and passes them to CompareDiff.
- Verify pass 1 C2 (diff ran synchronously on the main thread, no progress): fixed in 2f0176c8b. CompareDiff runs the comparison through diffWorker.js via useCompareResult and createDiffWorker, and shows "Comparing responses..." until the result arrives.
- Earlier notes that the worker was not wired and that secret values were not masked in the modal: answered by the fixes above.

## Artifact notes
- design.md, body diff for binary files: the file row shows "not compared" with the byte sizes and hashes, never "identical" - detail
- openspec/changes/response-comparison-diff-mode/proposal.md "## Traceability": S1/AC-3 omits task 4.7 and S1/AC-6 omits task 4.5, both of which name these criteria in their "covers:" text (from verification.md, pass 1) - detail
- createDiffWorker.js is a separate module, because Jest cannot parse the `import.meta.url` of a Worker URL; the modal specs mock it. The design names diffWorker.js only - detail
