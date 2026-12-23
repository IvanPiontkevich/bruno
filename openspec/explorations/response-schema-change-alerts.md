# Brownfield Exploration: Response Schema Change Alerts

Status: concluded
Pass: 1

## Discovery Context
### Feature Name
Response Schema Change Alerts (feature `response_schema_change_alerts`, AC prefix S3)
### Source Feature Definition
features/Response_Schema_Change_Alerts.md
### Discovery Goal
Find where a request's response can be inspected after execution, where collection files are written, renamed, moved, deleted and exported, and what the export and watcher code does with unknown files, so that the schema baseline feature (AC-1 to AC-9) can be specified against the real code.
### Repository Information
- Repository: bruno, https://github.com/IvanPiontkevich/bruno
- Branch: main
- Commit/SHA: 1e350cec9 (origin/main at exploration time)
- Discovery Date: 2026-12-23
### Project Run
first. Project state: openspec/ absent on origin/main (initialised by this start); schema none; context empty; rules none; main specs 0; archived changes 0; active changes 0; explorations 0; feature files 0; implementation folders 0. No earlier story to build on.

## OpenSpec Context
### Change
response-schema-change-alerts
### Affected Capabilities
- `new: schema-baseline` - save, view, update and delete a per-request JSON structure baseline (FR-1, FR-5, AC-1, AC-5). ADDED requirements only.
- `new: schema-comparison` - infer the structure of a JSON response, compare it with the baseline, classify added / removed / type-changed paths, apply ignore rules (FR-2, FR-3, FR-4, BR-3, BR-4, BR-8, AC-2, AC-3, AC-4, AC-8). ADDED requirements only.
- `new: baseline-storage` - the `.schemas/` folder: file format, sorted serialization, atomic write, watcher and CLI filtering, follow rename / move / delete (FR-7, FR-8, AC-9).
- `new: export-schema-warning` - pre-export warning in the ShareCollection dialog for the three export options (FR-6, AC-6, AC-7).
No capability exists under openspec/specs/ (main specs 0), so every delta kind is ADDED. Capability names are proposals; none collides with an active change (none exist).
### Current Behaviour
- Responses live in memory only, on the request item: `responseReceived` reducer, packages/bruno-app/src/providers/ReduxStore/slices/collections/index.js:687; the response is set on the item at packages/bruno-app/src/providers/ReduxStore/slices/collections/actions.js:3622. `sendRequest` starts at actions.js:588. Nothing about response structure is persisted (BA task, Current State, confirmed).
- Response pane: packages/bruno-app/src/components/ResponsePane/ (toolbar in ResponsePaneActions; an existing section for errors and unresolved variables in ResponseAlertsSection/index.js, which returns null when there is nothing to show).
- Size thresholds on main: 10 MB in QueryResult/index.js:125 and LargeResponseWarning/index.js:59; LARGE_BUFFER_THRESHOLD = 50 MB in packages/bruno-app/src/utils/common/index.js:238. `getContentType` (utils/common/index.js:88) and `formatResponse` (:249) exist for response handling.
- Collection files on disk: requests are `.bru` or `.yml` only. The watcher handles a file as a request only through `hasRequestExtension` (packages/bruno-electron/src/utils/filesystem.js:247; used at packages/bruno-electron/src/app/collection-watcher.js:332, :578, :643). A `.json` file therefore does not become a request in the watcher.
- Export: ShareCollection/index.js: ZIP at :50 (`renderer:export-collection-zip`), YAML at :62 (renderer-side `exportOpenCollection`, then `renderer:export-collection-yaml`), Postman opens a modal at :84; the proceed button is at :218. The Postman and YAML exporters work from Redux state (utils/exporters/opencollection.js, utils/collections/export.js), not from a folder scan, so an extra folder does not reach them. The ZIP export walks the folder (packages/bruno-electron/src/ipc/collection.js:2574) and skips only `node_modules` and `.git` (:2591), so `.schemas/` would be zipped unless excluded.
- Request identity: request uids are cached by file path (packages/bruno-electron/src/cache/requestUids.js:18, `getRequestUid(pathname)`). A baseline keyed by path would need the same rename, move and delete hooks as the uid cache.
- File operations that must update baselines (FR-8): `renderer:rename-item-name` (packages/bruno-electron/src/ipc/collection.js:1101), `renderer:rename-item-filename` (:1147), `renderer:delete-item` (:1274; folder delete at :1282 removes the folder recursively), `renderer:move-file-item` (:1737), `renderer:move-item` (:1754), `renderer:move-item-cross-format` (:1801), `renderer:move-folder-item` (:1844). Save goes through `renderer:save-request` (:572) and the `writeFile` helper (packages/bruno-electron/src/utils/filesystem.js:99), which was not verified as atomic.
- Watcher ignore rules: packages/bruno-electron/src/app/collection-watcher.js:837-870 ignore `node_modules`, `.git`, `.env*`, the root `mocks/` folder and user ignores from bruno.json. `.schemas/` is not ignored, but it is harmless because of the extension filter above. Precedent for a root-level reserved folder: `mocks/` (:855).
- CLI: packages/bruno-cli/src/utils/collection.js:52-62 traverses every folder except `node_modules`, `.git` and `environments`. How a non-request file is treated in the file branch was not read (see Gaps).
- Diff Mode: not on main (no matching code on origin/main). It exists on origin/response_comparison_diff_mode only.
### Traceability Ids
Form: `S3/AC-n` (AC prefix S3, analyst ids AC-1 to AC-9). No earlier story exists, so no ids are in use yet. Scenario names and tests carry the AC ref.
### Spec Drift
No main specs. Nothing to compare.

## Executive Summary
### Implementation Feasibility
High Complexity - a new comparison module, a new response-pane UI, a new settings section, export gating in two places, and file-system hooks on every rename, move and delete path; no existing code does structural comparison.
### Recommended Approach
Keep the comparison as a pure module (inference, diff, ignore rules) with no Electron or React imports, so it can be unit tested in packages/bruno-app. Store baselines as one JSON file per request under `.schemas/` mirroring the request path, written from the Electron main process through a new IPC handler next to `renderer:save-request`. Hook baseline rename, move and delete into the existing `renderer:rename-item-*`, `renderer:move-*` and `renderer:delete-item` handlers. Run comparison in the renderer after `responseReceived`, store the result on the item in memory, and gate the export dialog on that in-memory result. Show the status and alert in ResponsePane, next to ResponseAlertsSection.
### Estimated Change Surface
Large - about 4 packages (bruno-app, bruno-electron, bruno-cli filter, tests), roughly 12 to 15 source files touched or created, plus the export dialog and the request settings tab.

## Architecture Overview
### Relevant Domains
Response handling (renderer), collection file storage (Electron main), collection watcher, export (renderer and main), CLI runner.
### Existing Capabilities
- Read, unchanged: features/Response_Schema_Change_Alerts.md (the BA task, kept whole).
- Present, nothing relevant: /workspace/knowledge is not present ("Not present").
- The BA task section "Decisions (MR !6, Explore pass 1)" was read as the analyst's stated decisions and checked against the code above: storage in a dedicated folder (consistent with the code), export options (confirmed: three options, no folder export), exact-path ignore rules (no code conflict), in-memory result (consistent with Redux). It refers to MR !6, which is not this repository's merge request; this exploration does not rely on that reference.
### High-Level Flow
Send (actions.js:588) -> response in Redux (actions.js:3622) -> comparison in renderer against the baseline loaded from disk -> result stored on the item -> ResponsePane badge and details -> (ignore / update baseline) -> IPC write to `.schemas/` in Electron main -> watcher ignores it as a request -> ShareCollection export reads the in-memory results before proceeding.

## Relevant Files
### bruno: web client (packages/bruno-app)
#### File
Path: packages/bruno-app/src/providers/ReduxStore/slices/collections/index.js
Purpose: `responseReceived` reducer, item state.
Relevance: stores the comparison result on the item (new field).
Potential Changes: new reducer for baseline state and comparison result.
#### File
Path: packages/bruno-app/src/providers/ReduxStore/slices/collections/actions.js
Purpose: `sendRequest` (:588), response set on the item (:3622).
Relevance: comparison hook point after a response is received.
Potential Changes: call comparison after `responseReceived`; load baseline when needed.
#### File
Path: packages/bruno-app/src/components/ResponsePane/ResponsePaneActions/index.js (and ResponseAlertsSection/index.js)
Purpose: response toolbar; the alerts section that renders error cards and unresolved-variable notes.
Relevance: "Save as schema baseline", status badge, details panel (AC-1, AC-2, AC-3, AC-8).
Potential Changes: new actions and a new section; ResponseAlertsSection shows nothing when it has no items, so it can host the new card.
#### File
Path: packages/bruno-app/src/components/RequestPane/Settings/index.js
Purpose: request settings tabs (Tags etc.).
Relevance: new "Schema" section: baseline view, ignore list, update, delete (FR-4, FR-5).
Potential Changes: new tab section and its component.
#### File
Path: packages/bruno-app/src/components/ShareCollection/index.js
Purpose: export dialog; handlers for ZIP (:50), YAML (:62), Postman modal (:84), proceed (:81).
Relevance: pre-export warning (AC-6, AC-7).
Potential Changes: check in-memory results before each handler runs; new warning dialog.
#### File
Path: packages/bruno-app/src/components/Sidebar/Collections/Collection/CollectionItem/CollectionItemRow
Purpose: sidebar row.
Relevance: optional indicator (Phase 3 in the BA task). Not in the first release.
### bruno: desktop main process (packages/bruno-electron)
#### File
Path: packages/bruno-electron/src/ipc/collection.js
Purpose: IPC handlers for collection files: save-request (:572), export ZIP (:2574), rename, move, delete.
Relevance: new handlers to read, write (atomically) and delete baseline files (BA task, Technical Considerations); hooks on rename, move and delete (FR-8, AC-9).
Potential Changes: new `renderer:*-schema-baseline` handlers; rename/move/delete hooks; ZIP exclusion of `.schemas` if decided.
#### File
Path: packages/bruno-electron/src/app/collection-watcher.js
Purpose: chokidar watcher; ignore function (:837-870); request dispatch by extension (:332, :578, :643); unlink (:623).
Relevance: must not treat `.schemas/` files as requests (FR-7). Extension filter already does it; an explicit ignore is safer.
Potential Changes: add `.schemas` to the ignore check, next to the `mocks` rule.
#### File
Path: packages/bruno-electron/src/utils/filesystem.js
Purpose: `writeFile` (:99), `hasRequestExtension` (:247), `searchForRequestFiles` (:345).
Relevance: write helper and extension filter.
Potential Changes: reuse `writeFile`; verify atomicity before relying on it (see Gaps).
#### File
Path: packages/bruno-electron/src/cache/requestUids.js
Purpose: request uid cache keyed by path (:18).
Relevance: a baseline keyed by path follows the same rename/move/delete events.
### bruno: CLI (packages/bruno-cli)
#### File
Path: packages/bruno-cli/src/utils/collection.js
Purpose: collection loader; walks all folders except node_modules, .git, environments (:52-62).
Relevance: `bru run` should not treat `.schemas` files as requests (AC-9 side effect; BA task: `bru run` out of scope).
Potential Changes: skip `.schemas` in the walk (one line), or rely on the extension filter (to verify).
### bruno: common and tests
- packages/bruno-app/src/utils/common/index.js: `getContentType` (:88), `formatResponse` (:249), thresholds (:238).

## Reusable Components
### Component
Name: getContentType / JSON detection
Location: packages/bruno-app/src/utils/common/index.js:88
Purpose: content-type detection for response bodies.
Recommended Reuse: use it to decide "JSON or not" for AC-8, with a parse attempt as the final check.
### Component
Name: writeFile
Location: packages/bruno-electron/src/utils/filesystem.js:99
Purpose: write helper used by save-request.
Recommended Reuse: reuse for baseline writes, after checking atomicity.
### Component
Name: ResponseAlertsSection
Location: packages/bruno-app/src/components/ResponsePane/ResponseAlertsSection/index.js
Purpose: the response-pane section for cards.
Recommended Reuse: host the schema alert card beside the errors card.

## Existing Patterns
### Pattern
Description: Electron IPC handlers validate that the path is inside the collection (`validatePathIsInsideCollection`) before any file operation (bruno-electron, ipc/collection.js, e.g. :572 and :1101).
Reference Files: packages/bruno-electron/src/ipc/collection.js:572, :1101
Reason for Reuse: baseline handlers must have the same path check.
### Pattern
Description: Request and environment files are dispatched by extension in the watcher (`hasRequestExtension`), so unknown files are ignored (bruno-electron).
Reference Files: packages/bruno-electron/src/utils/filesystem.js:247; packages/bruno-electron/src/app/collection-watcher.js:332
Reason for Reuse: `.json` baselines are ignored by the same rule.
### Pattern
Description: A reserved root folder is excluded in the watcher by name (`mocks/`), with a comment-free rule in the ignore function (bruno-electron).
Reference Files: packages/bruno-electron/src/app/collection-watcher.js:855; packages/bruno-electron/src/ipc/openapi-sync.js:20 (RESERVED_FOLDER_NAMES)
Reason for Reuse: `.schemas` follows the same rule.
### Pattern
Description: Renderer exports are built from Redux state, not from disk (bruno-app utils/exporters).
Reference Files: packages/bruno-app/src/components/ShareCollection/index.js:62-66
Reason for Reuse: the Postman and YAML exports need no change for the baseline folder.
### Pattern
Description: Coding standards: the repository's CODING_STANDARDS.md at the root (read for the rule list; not summarised here).
Reference Files: CODING_STANDARDS.md
Reason for Reuse: naming and test placement.

## Dependency Analysis
### Direct Dependencies
- ResponsePane <- collections slice (`responseReceived`, actions.js:3622): the comparison runs on the same response.
- Watcher <- filesystem extension helper (filesystem.js:247): `.schemas` safety.
- ZIP export <- folder walk (ipc/collection.js:2591): `.schemas` inclusion.
- Rename/move/delete handlers <- request uid cache (requestUids.js): baseline follow.
### Indirect Dependencies
- bruno-cli loader (cli utils/collection.js:52) <- folder walk: `bru run` sees `.schemas`.
### External Libraries
None new (BA task, Dependencies: "No new libraries required"). Not verified against packages/bruno-app/package.json; checked in implementation.
### Third-Party Services
None.

## Data Model Analysis
### Primary Entities
#### Entity
Name: SchemaBaseline (new, file)
Fields: request path (mirrored), schema map { path -> type, nullable, item structure for arrays }, ignore list (exact paths), created and updated timestamps (NFR Auditability), sorted keys.
Usage: one file per request under `.schemas/`, no values (BR-2).
#### Entity
Name: Comparison result (new, in memory)
Fields: request uid, added[], removed[], typeChanged[{path, baseline, current}], status (matches | changed | not available | not checked).
Usage: stored on the item in Redux; read by ResponsePane and by the export gate; lost on restart (BR-7).

## API Analysis
### Existing Endpoints
Electron IPC: `renderer:save-request` (ipc/collection.js:572), `renderer:export-collection-zip` (:2574), `renderer:export-collection-yaml`.
### Potential Extension Points
New IPC handlers next to save-request: read, write, delete baseline (BA task, Technical Considerations).
### New Endpoints Required
IPC: `renderer:read-schema-baseline`, `renderer:save-schema-baseline`, `renderer:delete-schema-baseline` (names proposed, to be fixed in the proposal).

## Configuration Analysis
### Existing Configuration
- openspec/config.yaml `context:` changed on this first run (it was empty): added, with the traceability-ids line, the stack, the file-based collection model, the IPC path-check rule and the command reference. Old text: none (empty). New text: the block above in the file. `schema:` and `rules:` unchanged.
- bruno.json `ignore` list: user ignores used by the watcher (collection-watcher.js:859). Not changed.
### New Configuration Requirements
- Size limit for comparison (BA Question 1): one constant, see BA Task Questions.

## Documentation Impact
- docs/ (repository root) holds contributing, playwright and publishing guides; no user guide for requests or response features was found in docs/. The BA task's Definition of Done asks for a user guide for baselines. Where it lives was not verified (Gap-3).

## Testing Analysis
### Existing Tests
- Unit: packages/bruno-app spec files next to source (e.g. src/utils/common/index.spec.js), jest with jsdom (run from packages/bruno-app).
- Unit: packages/bruno-electron/tests/ (jest, node) and src/**/*.spec.js.
- Integration: packages/bruno-electron/tests/ipc/ and tests/app/.
- End-to-end (not run by this flow): /tests (Playwright), including tests/export (ShareCollection export) and tests/collection.
### Impacted Test Suites
- tests/export: export flows; the warning must not break them (AC-7).
- packages/bruno-app ResponsePane specs (src/components/ResponsePane).
- packages/bruno-electron tests/ipc for the collection handlers.
### New Tests Required
Unit Tests: schema inference and comparison (AC-2, AC-3, EC-1, EC-2, EC-3, BR-3, BR-8), ignore rules (AC-4), baseline file format (FR-7); in packages/bruno-app and packages/bruno-electron.
Integration Tests: save baseline (AC-1), alert on change (AC-2), ignore path (AC-4), pre-export warning (AC-6, AC-7), baseline follows rename and delete (AC-9), non-JSON (AC-8). Test names carry the S3/AC ref.
Left to the test flow: the drag-and-drop and visual alert in a real browser, the export dialog warning end to end (Playwright under /tests), and the size and time target (NFR under 100 ms).

## Gaps Identified
### Gap-1
Description: The bruno-cli file branch (packages/bruno-cli/src/utils/collection.js:52-62 and below) was not read to the end; how it treats a `.json` file under a non-environment folder is unverified.
Impact: `bru run` could try to parse `.schemas/*.json` as a request.
Recommendation: verify during the proposal step; skip `.schemas` in the walk to be safe (one line).
### Gap-2
Description: Atomicity of `writeFile` (filesystem.js:99) is not verified; the BA task requires atomic saves (NFR Reliability).
Impact: an interrupted save could corrupt a baseline.
Recommendation: specify a temp-file-then-rename write in the design, or confirm the helper does it.
### Gap-3
Description: Location of the user guide for response features is not verified (docs/ has no request user guide).
Impact: Documentation Impact task cannot name a path yet.
Recommendation: a task that names the doc once found.
### Gap-4
Description: The BA task section "Decisions (MR !6, Explore pass 1)" refers to an MR that is not this repository's; the analyst's text is kept as written.
Impact: none on the code; the reference is stale.
Recommendation: the analyst removes or fixes the reference in the BA task.
### Gap-5
Description: The target repository conflicts between the BA task (GitHub bruno in "AI Context"; assets.engine.capgemini.com in "Technical Considerations") and the story. Already asked in the Start comment.
Impact: the story and the merge request sit on GitHub bruno; a move would change the target.
Recommendation: a person confirms (see Start comment).

## Risks
### Technical Risks
- Noisy alerts from polymorphic arrays and nullable fields (BA task risk) -> union rules (BR-8, EC-1) and ignore paths.
- The ZIP export zips `.schemas/` (ipc/collection.js:2591) -> exclusion or accepted inclusion (BA Question 2).
- Baseline files written by the main process while the watcher runs -> ignored by extension; add explicit ignore.
- Comparison of multi-MB responses in the renderer (QueryResult already warns at 10 MB, LargeResponseWarning) -> skip above a limit.
- Keyed by path, baselines must follow rename and move in all seven handlers listed above, or orphan.
### Performance Risks
- Comparison on every execution for requests with baselines; target under 100 ms for 1 MB (NFR).
### Security Risks
- Baselines must not hold values (BR-2); the writer must store types only.
- Response content is untrusted; inference must not evaluate it (BA task Security).
### Operational Risks
- Stale baselines and merge conflicts in `.schemas/` files (BA task risk); deterministic sorted output reduces churn.
### Mitigation Strategy
Pure comparison module with unit tests; explicit `.schemas` ignore in watcher and CLI walk; hooks on every rename, move and delete handler; size limit aligned with the 10 MB threshold; deterministic serialization.

## Recommended Implementation Strategy
### Phase 1
Pure comparison module and its unit tests (no UI). Baseline file format and IPC read, write, delete handlers with the watcher and CLI exclusion.
### Phase 2
Save baseline and alert in ResponsePane; request Settings Schema section; rename, move and delete hooks.
### Phase 3
Pre-export warning in ShareCollection; optional sidebar indicator.

## AI Development Context
### Primary Entry Points
packages/bruno-app/src/providers/ReduxStore/slices/collections/actions.js:588 (sendRequest), :3622 (response set); packages/bruno-app/src/components/ShareCollection/index.js:81 (proceed); packages/bruno-electron/src/ipc/collection.js:572 (save-request).
### Key Services
packages/bruno-electron/src/app/collection-watcher.js (watcher); packages/bruno-electron/src/ipc/collection.js (file ops).
### Key Data Models
Redux collection item (responseReceived); request uid cache (packages/bruno-electron/src/cache/requestUids.js).
### Key Components
ResponsePane (ResponsePaneActions, ResponseAlertsSection); RequestPane/Settings; ShareCollection.
### Recommended Reuse
writeFile (filesystem.js:99), hasRequestExtension (:247), validatePathIsInsideCollection pattern, getContentType (utils/common/index.js:88).
### Avoid Modifying
packages/bruno-electron/src/ipc/network/index.js (request execution; BA task says not modified); bruno-lang grammar; bruno-filestore formats.
### Implementation Notes
Unit tests run per package; bruno-app and bruno-electron suites are run in parts (see /workspace/execution/bruno.md, Test limits).

## Implementation Readiness Checklist
- [x] Project run and earlier stories checked
- [x] Relevant files identified
- [x] Reusable components identified (or none apply)
- [x] Dependencies mapped
- [x] Risks assessed
- [x] Technical approach proposed
- [x] Testing strategy documented
- [x] Spec drift checked
- [x] BA task questions settled
- [x] Open questions documented

## BA Task Questions
- Q1 size and depth limits: default taken: a constant aligned with the 10 MB threshold (QueryResult/index.js:125, LargeResponseWarning/index.js:59); the BA task's EC-6 already asks for this alignment. Open: Question 1 (only the choice constant vs user preference).
- Q2 Postman and YAML exporters, bruno-cli, ZIP: Postman and YAML exporters read Redux state, so the folder is never read (utils/exporters, ShareCollection:62-66); bruno-cli file branch unverified (Gap-1); ZIP includes the folder (ipc/collection.js:2591). Open: Question 2 (ZIP inclusion).
- Q3 persistence of results across restarts: answered by BR-7 and EC-8 (in memory only for the first release). Follow-up is a business decision: open: Question 3.
- Decisions section of the BA task (storage, export flows, arrays and null, persistence, ignore rules, environments, CLI, UI placement): consistent with the code (see Existing Capabilities); taken as settled.

## Open Questions
### Question 1
What limit applies to comparison? Options: A) one constant at 10 MB, the existing threshold; B) a user preference in settings; C) a constant at 50 MB, the existing LARGE_BUFFER_THRESHOLD. Default: A. Blocks: no
### Question 2
Should the ZIP export include the `.schemas/` folder? Options: A) include, since FR-7 says baselines are shared with the requests; B) exclude, so exported archives carry no baselines. Default: A. Blocks: no
### Question 3
Should persisting comparison results across restarts be a follow-up? Options: A) yes, a later phase; B) no, in this story. Default: A. Blocks: no
