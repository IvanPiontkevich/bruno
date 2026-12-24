## Why
Bruno users only learn that a response's structure changed when an assertion fails, a consumer breaks, or someone compares responses by hand. Nothing records the structure a response is expected to have, so the regression cannot be pointed at a field, path or date. A saved, file-based schema baseline per request lets Bruno flag added, removed and type-changed fields on the next execution, and warn before a collection with mismatched requests is exported.

## What Changes
- Save the structure (paths, JSON types, nullability, array item structure; never values) of the current JSON response of a request as its schema baseline, from the response pane ("Save as schema baseline"). Saving from a non-2xx response needs explicit confirmation (BR-5) (S3/AC-1).
- Record in each baseline when it was created or last updated (auditability).
- View the saved baseline from the request's Schema section (FR-5).
- Compare the response of every execution outside the collection runner of a request that has a baseline with that baseline, and classify each difference as added, removed or type changed, by full path (S3/AC-2).
- Compare only completed responses. A cancelled request (`response: null`), a network error (`isError`) and the start of a streamed response, before its data is complete, are not compared: no alert is raised and the status is set to "not available", replacing the previous result. gRPC and WebSocket requests do not use this action (out of scope).
- Show a schema status in the response pane: a badge plus a details panel listing the changes grouped by type with baseline and current types; a "matches baseline" state when nothing differs (S3/AC-2, S3/AC-3).
- Ignore paths: "Ignore this path" on an alert entry and an ignore list in a new Schema section of the request settings; ignored paths and their nested paths never produce a change; "Remove from ignore list" returns a path to the comparison (S3/AC-4, FR-4).
- Update the baseline to the current structure ("Update baseline") and delete it; both need confirmation; the alert clears after an update (S3/AC-5).
- Before any ShareCollection export (ZIP, OpenCollection YAML, Postman), show a warning listing the requests whose latest comparison in the current session is a mismatch, with cancel, review and continue; no warning when there is none (S3/AC-6, S3/AC-7).
- Non-JSON or unparseable responses are not compared; an informational message says that schema comparison is not available, and no alert is raised (S3/AC-8, AF-5).
- A corrupted or unreadable baseline file shows an error, skips the comparison for that request, and offers to delete the baseline and save it again.
- A write failure leaves the previous baseline unchanged and lets the user retry.
- A response over the size limit (10 MB, aligned with the existing large-response threshold) or the maximum nesting depth (a constant set in design.md) is skipped and the user is informed (EC-6).
- Store baselines and ignore rules in a `.schemas/` folder in the collection that mirrors the request paths, as sorted, diff-friendly files written atomically from the Electron main process; the collection watcher and the CLI never treat them as requests or folders (S3/AC-9).
- Rename, move and delete of a request also rename, move or delete its baseline (S3/AC-9). A move to another collection (`renderer:move-item`, `renderer:move-item-cross-format`) moves the baseline to the target collection's `.schemas/` and follows the final file name, including a numeric suffix added on a name collision.
- Cloning: `renderer:clone-collection` copies baselines. A cloned or pasted request or folder starts without a baseline.
- The `.bru` to `.yml` migration moves baselines with their requests; OpenAPI sync deletion of a request also deletes its baseline.
- Inference and comparison run after the response is stored: they never delay the request or the display of its response, and a failure in them never fails the request (BA non-functional requirements; the status becomes "not available").
- Array items are compared as one item structure (the union of the item structures; a path is type changed only when a new type appears); an empty baseline array does not report its items as added; a change between a type and `null` is a type change (BR-8, EC-1, EC-2).
- A response whose JSON root changes type (object to array, or the reverse) is reported as one root-level change, not as every nested path removed (EC-3, limited to JSON responses; see Clarifications).
- Comparison results live in memory for the session only; after a restart, requests are "not checked" (BR-7, EC-8).
- Documentation: a user guide for baselines at `docs/response-schema-baselines.md` (Definition of Done).
- **Out of this change**: the collection runner, the `bru run` CLI failing on mismatch, gRPC and WebSocket requests, environment-specific baselines, collection-wide ignore rules, wildcard ignore paths, non-JSON bodies, headers and status codes, OpenAPI or JSON Schema import and export, persisting comparison results across restarts, and the optional sidebar indicator.

## Capabilities
### New Capabilities
- `schema-baseline`: save, view, update and delete the JSON structure baseline of one request, with its creation and update record, and the rules for corrupted files and write failures (S3/AC-1, S3/AC-5, BR-5, FR-5).
- `schema-comparison`: infer the structure of a JSON response, compare it with a baseline, classify added, removed and type-changed paths, apply exact-path ignore rules, and skip responses that are not comparable (S3/AC-2, S3/AC-3, S3/AC-4, S3/AC-8, EC-6).
- `baseline-storage`: the `.schemas/` folder, its file format, deterministic serialization, atomic write, exclusion from the watcher and the CLI walk, and following rename, move, clone, migration, OpenAPI sync and delete of requests (S3/AC-9).
- `export-schema-warning`: the pre-export warning of the ShareCollection dialog for the three export options (S3/AC-6, S3/AC-7).

### Modified Capabilities
None. No capability exists under `openspec/specs/` yet, so every capability is new.

## Impact
- **bruno, packages/bruno-app** (renderer): the response-pane status and actions (`components/ResponsePane`, `ResponsePaneActions`, `ResponseAlertsSection`), the request settings "Schema" section (`components/RequestPane/Settings`), the export gate in `components/ShareCollection`, and a pure inference, comparison and ignore-rule module under `utils/`. A hook on `responseReceived` (dispatched from `slices/collections/actions.js` at the success, cancelled and error paths, and from `components/AppView` and `components/CollectionApp`) runs the comparison and stores the result on the item in the Redux collections slice; the item response is set at `slices/collections/index.js:694`. The listener middleware is registered in `providers/ReduxStore/index.js`. New files: `packages/bruno-app/src/utils/schema-baseline/` (`infer.js`, `compare.js`, `ignore.js`, `format.js`, `constants.js`, `export-check.js`); the middleware `providers/ReduxStore/middlewares/schema-baseline/index.js`; the thunks `providers/ReduxStore/slices/collections/schema-baseline-actions.js`; and the components `components/ResponsePane/SchemaBaseline/` (`SaveSchemaBaseline`, `CorruptedBaselineNotice`, `SchemaStatus`, `SchemaChangesPanel`), `components/RequestPane/Settings/SchemaSettings/` and `components/ShareCollection/SchemaExportWarning/`.
- **bruno, packages/bruno-electron** (main process): IPC handlers next to `renderer:save-request` in `ipc/collection.js` to read, save atomically and delete a baseline, each with the existing collection-path check; hooks into the rename, move and delete handlers (`renderer:rename-item-filename`, `renderer:delete-item`, `renderer:move-file-item`, `renderer:move-item`, `renderer:move-item-cross-format`, `renderer:move-folder-item`), the `.bru` to `.yml` migration (`ipc/yml-migration.js`), request deletion in OpenAPI sync (`ipc/openapi-sync.js`) and `renderer:clone-collection`; an explicit `.schemas` ignore in `app/collection-watcher.js`, next to the `mocks` rule. New file: `packages/bruno-electron/src/utils/schema-baseline.js` (path, read, atomic write, move and delete helpers).
- **bruno, packages/bruno-cli**: skip a folder named `.schemas` in the collection loader (`src/utils/collection.js`).
- **Documentation**: a new user guide `docs/response-schema-baselines.md` in the docs repository (path given by the reviewer; `docs/` holds the contributing, playwright and publishing guides and no request guide).
- **Dependencies**: none new (BA task, Dependencies).
- **Data and APIs**: no database. New IPC channels for baselines. Baseline files under `.schemas/` are part of the collection on disk and are included in ZIP export.
- **Tests**: unit tests in `packages/bruno-app` (inference, comparison, ignore rules, file format) and `packages/bruno-electron` (storage, handlers, watcher exclusion); integration tests in `packages/bruno-electron/tests/` and the app specs for the pieces above. Existing suites that may change: `tests/export` (end to end, not run by this flow) and the ResponsePane specs.

## Clarifications
- Q: Does EC-3 (a root type change reported as one root-level change) also apply to a non-JSON response? A: No. S3/AC-8 and AF-5 require that a non-JSON response raises no alert; EC-3 is limited to JSON root type changes. Source: exploration (Gap-6), and BA task S3/AC-8, AF-5.
- Q: Is a change between a type and `null` a type change (EC-2 leaves it open)? A: Yes. Source: BA task, BR-8.
- Q: How are arrays with several item types, or an empty baseline array, compared? A: A path is type changed only when a new type appears in the union of item types; an empty baseline array does not report its items as added. Source: reviewer (Explore Review, exploration BA Task Questions).
- Q: What size limit applies to comparison (BA Question 1)? A: A 10 MB constant aligned with the existing large-response threshold, plus a maximum depth constant. The depth value is set in design.md. Source: reviewer (Explore Review).
- Q: Do the ZIP export, the CLI and the Postman and YAML exporters handle `.schemas/` (BA Question 2)? A: The ZIP export includes `.schemas/`; the watcher ignores it explicitly so it does not appear as a folder in the tree or in Postman and YAML exports; the CLI skips the folder. Source: reviewer (Explore Review), exploration (Gap-1 closed).
- Q: Are comparison results persisted across restarts (BA Question 3)? A: No, in memory for the session; persistence is a follow-up story. Source: reviewer (Explore Review), BA task BR-7.
- Q: Is the collection runner covered? A: No, the runner stays out of scope for this change. Source: reviewer (Explore Review), exploration.
- Q: Should the BA task file be corrected for its contradictions (EC-2, EC-3, array rules, the runner in Out of Scope, stale references)? A: No. The BA task is kept as it is; where it differs from this proposal, the proposal wins. Source: reviewer (proposal pass 1 review, Q1 B).
- Q: Which repository is the target? A: `IvanPiontkevich/bruno`, the story's repository and merge request. The BA task's Technical Considerations names another host, which is not used. Source: reviewer (proposal pass 1 review, Q2 A).
- Q: Which responses are compared when `responseReceived` fires for a cancelled, errored or still-streaming request? A: None of them; status is "not available" and any previous result is replaced. Source: reviewer (proposal pass 1 review).
- Q: Are gRPC and WebSocket requests covered? A: No, they do not use this action. Source: reviewer (proposal pass 1 review).
- Q: The BA task's Validation says "Save as schema baseline" is enabled only for a parseable JSON response, but its Error Handling expects the message "Schema baseline can only be saved for JSON responses." A: The action is shown on every response; selecting it on a non-JSON response shows that message and writes nothing, so the message can be shown at all. The Validation rule is overridden. Source: proposal (the BA task differs; the proposal wins, reviewer proposal pass 1 Q1 B); tasks 4.4 and the schema-baseline scenario "saving from a non-JSON response is refused".
- Q: Are inference and comparison asynchronous for larger responses, with a configurable limit (BA non-functional requirements)? A: Comparison runs after the response is stored and never blocks it (requirement "a comparison never blocks a request"). Responses above the limit are not compared at all; the limit is the 10 MB constant, not a setting. Source: BA task Non-Functional Requirements; the proposal wins where they differ (reviewer proposal pass 1 Q1 B).

## Traceability
- S3/AC-1: `schema-baseline` / Requirement: save baseline; tasks 1.1, 2.1, 2.2, 4.4
- S3/AC-2: `schema-comparison` / Requirement: detect added, removed and type-changed paths; tasks 1.2, 4.2, 4.7
- S3/AC-3: `schema-comparison` / Requirement: matches baseline; tasks 1.2, 4.2, 4.6
- S3/AC-4: `schema-comparison` / Requirement: ignore paths; tasks 1.4, 4.7, 4.8
- S3/AC-5: `schema-baseline` / Requirement: update and delete baseline; tasks 1.5, 2.1, 2.2, 4.1, 4.7, 4.8
- S3/AC-6: `export-schema-warning` / Requirement: warn before export; tasks 5.1, 5.2
- S3/AC-7: `export-schema-warning` / Requirement: no warning without mismatches; tasks 5.1, 5.2
- S3/AC-8: `schema-comparison` / Requirement: non-JSON responses are not compared; tasks 1.3, 4.3, 4.6
- S3/AC-9: `baseline-storage` / Requirements: baseline follows the request (rename, delete, migration, OpenAPI sync), baselines are stored in .schemas and are not requests; tasks 2.3, 2.4, 2.5, 2.8, 2.9, 3.1
- BR-3, BR-8, EC-1, EC-2: `schema-comparison` / Requirement: array items and null follow the union rules; tasks 1.2
- EC-3: `schema-comparison` / Requirement: root type change is one change; tasks 1.3
- EC-5: `schema-comparison` / Requirement: detect added, removed and type-changed paths (scenario EC-5 an edited request is still compared with its baseline); tasks 4.2
- BR-5: `schema-baseline` / Requirement: saving from a non-2xx response needs confirmation; tasks 4.4
- FR-5: `schema-baseline` / Requirement: view the saved baseline; tasks 4.8
- Corrupted or unreadable baseline: `schema-baseline` / Requirement: corrupted baseline is reported and can be re-saved; tasks 1.5, 2.1, 4.5
- Write failure: `schema-baseline` / Requirement: a failed write keeps the previous baseline; tasks 2.1, 2.2, 4.5
- Auditability: `schema-baseline` / Requirement: baseline records its creation and last update; tasks 1.5, 2.1
- EC-6: `schema-comparison` / Requirement: oversized or too deep responses are skipped; tasks 1.1, 4.3
- Compared responses: `schema-comparison` / Requirement: only completed responses are compared; tasks 4.3
- BR-7: `schema-comparison` / Requirement: comparison results live for the session; tasks 4.1
- Moves between collections: `baseline-storage` / Requirement: baseline moves with the request to another collection; tasks 2.6
- Cloning: `baseline-storage` / Requirement: a cloned or pasted request starts without a baseline; tasks 2.7
- ZIP export: `baseline-storage` / Requirement: ZIP export includes the baselines; tasks 5.2
- BR-1 (replace confirmation): `schema-baseline` / Requirement: save baseline (scenario replacing an existing baseline asks first); tasks 4.4
- FR-4 (remove from ignore list): `schema-comparison` / Requirement: ignore paths (scenario an ignored path is removed from the ignore list); tasks 4.8
- Comparison never blocks a request (BA non-functional): `schema-comparison` / Requirement: a comparison never blocks a request; tasks 4.2, 4.3
- BA task Validation vs. save action: `schema-baseline` / Requirement: saving from a non-JSON response is refused (see Clarifications); tasks 4.4
- Documentation: task 6.1 (a document, not behaviour, so no requirement)

## Test Scope
In this flow: unit tests for schema inference, comparison, ignore rules, the baseline file format and the not-comparable cases (`packages/bruno-app`, `packages/bruno-electron`), and integration tests for save, alert on change, ignore path, pre-export warning, baseline follows rename, move, clone and delete, corrupted file, write failure and non-JSON responses (`packages/bruno-electron/tests/` and the app specs). The scaffolding runs no new runner: the existing Jest setup of each package is used.
Left to the test flow:
- S3/AC-2 and S3/AC-3 visual alert and badge in a real browser: UI - the layout and styling cannot be shown by a unit or integration test.
- S3/AC-6 and S3/AC-7 export dialog warning end to end: end-to-end - the ShareCollection flow runs in the Electron app (Playwright, under `/tests`).
- S3/AC-1 saving from the response pane in a real browser: UI - the action runs in the rendered response pane.
- schema-comparison "restart clears comparison results" (BR-7, EC-8): application restart - needs the packaged app to be restarted; the unit test covers only a fresh in-memory store.
- NFR target of under 100 ms for a 1 MB response: performance - needs timed runs in the app.
- Existing suites that may be affected: `/tests/export` (end to end) and the ResponsePane specs under `packages/bruno-app/src/components/ResponsePane`.
