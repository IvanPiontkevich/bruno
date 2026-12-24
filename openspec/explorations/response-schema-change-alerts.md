# Brownfield Exploration: Response Schema Change Alerts

Status: concluded
Pass: 2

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
- Responses live in memory only, on the request item. `sendRequest` (packages/bruno-app/src/providers/ReduxStore/slices/collections/actions.js:588) dispatches `responseReceived` at actions.js:672 (success), :687 (cancelled, `response: null`) and :706 (error). Two more paths dispatch it without `sendRequest`: packages/bruno-app/src/components/AppView/index.js:216 and packages/bruno-app/src/components/CollectionApp/index.js:260. The reducer is packages/bruno-app/src/providers/ReduxStore/slices/collections/index.js:687, and it sets the item response at index.js:3622. (actions.js:3622 is `saveDotEnvVariables` and is not a response hook.) The collection runner writes to `collection.runnerResult` (slices/collections/index.js:3619), not to `item.response`; it is out of scope for the first release. Nothing about response structure is persisted (BA task, Current State, confirmed).
- Response pane: packages/bruno-app/src/components/ResponsePane/ (toolbar in ResponsePaneActions; an existing section for errors and unresolved variables in ResponseAlertsSection/index.js, which returns null when there is nothing to show).
- Size thresholds on main: 10 MB in QueryResult/index.js:125 and LargeResponseWarning/index.js:59; LARGE_BUFFER_THRESHOLD = 50 MB in packages/bruno-app/src/utils/common/index.js:238. `getContentType` (utils/common/index.js:88) and `formatResponse` (:249) exist for response handling.
- Collection files on disk: requests are `.bru` or `.yml` only. The watcher handles a file as a request only through `hasRequestExtension` (packages/bruno-electron/src/utils/filesystem.js:247; used at packages/bruno-electron/src/app/collection-watcher.js:332, :578, :643). A `.json` file therefore does not become a request in the watcher.
- Export: ShareCollection/index.js: ZIP at :50 (`renderer:export-collection-zip`), YAML at :62 (renderer-side `exportOpenCollection`, then `renderer:export-collection-yaml`), Postman opens a modal at :84; the proceed button is at :218. The Postman and YAML exporters work from Redux state (utils/exporters/opencollection.js, utils/collections/export.js). The watcher adds every folder to Redux (see Watcher below), so a `.schemas` folder reaches them as an empty folder item unless the watcher ignores it. The ZIP export walks the folder (packages/bruno-electron/src/ipc/collection.js:2574) and skips only `node_modules` and `.git` (:2591), so `.schemas/` would be zipped. Decided: included (Question 2).
- Request identity: request uids are cached by file path (packages/bruno-electron/src/cache/requestUids.js:18, `getRequestUid(pathname)`). A baseline keyed by path would need the same rename, move and delete hooks as the uid cache.
- File operations that must update baselines (FR-8): `renderer:rename-item-filename` (packages/bruno-electron/src/ipc/collection.js:1147), `renderer:delete-item` (:1274; folder delete at :1282 removes the folder recursively), `renderer:move-file-item` (:1737), `renderer:move-item` (:1754), `renderer:move-item-cross-format` (:1801), `renderer:move-folder-item` (:1844). `renderer:rename-item-name` (:1101) is not on the list: it rewrites the file content and keeps the path. Also affected: the `.bru` to `.yml` migration (packages/bruno-electron/src/ipc/yml-migration.js), request deletion in OpenAPI sync (packages/bruno-electron/src/ipc/openapi-sync.js:1745, :1781, :2118) and `renderer:clone-collection` (ipc/collection.js:269), which copies request files only and so must also copy baselines. Save goes through `renderer:save-request` (:572) and the `writeFile` helper (packages/bruno-electron/src/utils/filesystem.js:99), which ends in `safeWriteFile` (:569) and `fsExtra.outputFileSync` (:574): it is not atomic (Gap-2).
- Watcher ignore rules: packages/bruno-electron/src/app/collection-watcher.js:837-870 ignore `node_modules`, `.git`, `.env*`, the root `mocks/` folder and user ignores from bruno.json. `.schemas/` is not ignored. The extension filter covers files only: `addDir` (collection-watcher.js:433, registered at :885) adds every folder to the Redux tree, so `.schemas` would show in the sidebar and be exported as an empty folder to YAML and Postman. An explicit ignore is required. Precedent for a root-level reserved folder: `mocks/` (:855).
- CLI: packages/bruno-cli/src/utils/collection.js:52-62 traverses every folder except `node_modules`, `.git` and `environments`, and adds each one as a folder item (:61). The file branch skips any file whose extension is not the collection's request extension (:69), so `.json` baselines are never parsed (Gap-1, closed).
- Diff Mode: not on main (no matching code on origin/main). It exists on origin/response_comparison_diff_mode only.
### Traceability Ids
Form: `S3/AC-n` (AC prefix S3, analyst ids AC-1 to AC-9). No earlier story exists, so no ids are in use yet. Scenario names and tests carry the AC ref.
### Spec Drift
No main specs. Nothing to compare.

## Executive Summary
### Implementation Feasibility
High Complexity - a new comparison module, a new response-pane UI, a new settings section, export gating in two places, and file-system hooks on every rename, move and delete path; no existing code does structural comparison.
### Recommended Approach
Keep the comparison as a pure module (inference, diff, ignore rules) with no Electron or React imports, so it can be unit tested in packages/bruno-app. Store baselines as one JSON file per request under `.schemas/` mirroring the request path (named without the request extension, so migration does not orphan them), written atomically (temp file, then rename) from the Electron main process through a new IPC handler next to `renderer:save-request`. Hook baseline rename, move and delete into the existing `renderer:rename-item-*`, `renderer:move-*` and `renderer:delete-item` handlers. Run comparison in the renderer on every `responseReceived` dispatch (sendRequest, AppView/index.js:216, CollectionApp/index.js:260), not only inside sendRequest, store the result on the item in memory, and gate the export dialog on that in-memory result. The runner is out of scope for the first release. Show the status and alert in ResponsePane, next to ResponseAlertsSection.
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
Send (actions.js:588) -> `responseReceived` dispatched (actions.js:672, :687, :706; AppView/index.js:216 and CollectionApp/index.js:260 directly) -> reducer sets the item response (slices/collections/index.js:3622) -> comparison in renderer against the baseline loaded from disk (hook: a Redux middleware or listener on `responseReceived` in providers/ReduxStore/index.js, decided in the proposal) -> result stored on the item -> ResponsePane badge and details -> (ignore / update baseline) -> IPC write to `.schemas/` in Electron main -> watcher ignores `.schemas` (explicit ignore, not only the extension filter) -> ShareCollection export reads the in-memory results before proceeding.

## Relevant Files
### bruno: web client (packages/bruno-app)
#### File
Path: packages/bruno-app/src/providers/ReduxStore/slices/collections/index.js
Purpose: `responseReceived` reducer (:687), sets the item response (:3622), runner result (:3619).
Relevance: stores the comparison result on the item (new field).
Potential Changes: new reducer for baseline state and comparison result.
#### File
Path: packages/bruno-app/src/providers/ReduxStore/slices/collections/actions.js
Purpose: `sendRequest` (:588) dispatches `responseReceived` at :672 (success), :687 (cancelled, response null), :706 (error). `saveDotEnvVariables` is at :3622 (not a response hook).
Relevance: one of three dispatch sites that the comparison must cover.
Potential Changes: load the baseline when a request is sent; the comparison itself runs on the reducer side, not per site.
#### File
Path: packages/bruno-app/src/components/AppView/index.js
Purpose: dispatches `responseReceived` directly at :216.
Relevance: second dispatch site, bypasses `sendRequest`.
Potential Changes: none beyond the shared hook.
#### File
Path: packages/bruno-app/src/components/CollectionApp/index.js
Purpose: dispatches `responseReceived` directly at :260 (runtime-variable overrides, then send).
Relevance: third dispatch site, bypasses `sendRequest`.
Potential Changes: none beyond the shared hook.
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
Purpose: chokidar watcher; ignore function (:837-870); request dispatch by extension (:332, :578, :643); unlink (:623); `addDir` handler (:433, :885).
Relevance: must not treat `.schemas/` files as requests (FR-7), and must not add the folder to the tree: the extension filter does the first only.
Potential Changes: add `.schemas` to the ignore check, next to the `mocks` rule (required).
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
Relevance: `bru run` should not add `.schemas` as a folder item (AC-9 side effect; BA task: `bru run` out of scope).
Potential Changes: skip a folder named `.schemas` in `traverse` (one line); the extension filter already keeps `.json` out.
#### File
Path: packages/bruno-electron/src/ipc/yml-migration.js
Purpose: `.bru` to `.yml` migration.
Relevance: moves request files, so baselines must move with them (FR-8).
Potential Changes: move the baseline next to the request.
#### File
Path: packages/bruno-electron/src/ipc/openapi-sync.js
Purpose: OpenAPI sync; deletes request files at :1745, :1781 and :2118.
Relevance: deleted requests must delete their baselines (FR-8).
Potential Changes: delete the baseline with the request.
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
- ResponsePane <- collections slice (`responseReceived` reducer, slices/collections/index.js:687 and :3622; dispatched from actions.js:672, :687, :706, AppView/index.js:216, CollectionApp/index.js:260): the comparison runs on the same response at all three dispatch sites.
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
- Pass 2 (reviewer item 11): the `context:` line that said "Build and test commands are in /workspace/execution/bruno.md (npm ci, the build order, per-package jest runs in parts)." was replaced by the commands themselves, because that file is not in the repository. Old text: "Build and test commands are in /workspace/execution/bruno.md (npm ci, the build order, per-package jest runs in parts)." New text: the Build and Tests lines with the commands and the limits (openspec/config.yaml, `context:`). `schema:` and `rules:` unchanged.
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
### Gap-1 (closed in pass 2)
Description: The bruno-cli file branch skips any file whose extension is not the request extension (packages/bruno-cli/src/utils/collection.js:69), so `.schemas/*.json` is never parsed. The folder is still added as an empty folder item (:61).
Impact: `bru run` shows an empty `.schemas` folder item.
Recommendation: skip a folder named `.schemas` in `traverse` (one line).
### Gap-2 (closed in pass 2)
Description: `writeFile` (filesystem.js:99) ends in `safeWriteFile` (:569) and `fsExtra.outputFileSync` (:574). It is not atomic.
Impact: an interrupted save could corrupt a baseline; the BA task requires atomic saves (NFR Reliability).
Recommendation: specify a write to a temp file in the same folder, then a rename over the target.
### Gap-3
Description: Location of the user guide for response features is not verified (docs/ has no request user guide).
Impact: Documentation Impact task cannot name a path yet.
Recommendation: a task that names the doc once found.
### Gap-4
Description: The BA task section "Decisions (MR !6, Explore pass 1)" refers to an MR that is not this repository's, and the BA task cites MR !4 for the Diff Mode story; both are stale references in the analyst's text, kept as written.
Impact: none on the code.
Recommendation: the analyst removes the references in the BA task.
### Gap-6
Description: The BA task contradicts itself on three points, and its Technical Considerations names a GitLab repository as the target. EC-3 (JSON to non-JSON root change is a root-level change) conflicts with AC-8 and AF-5 (no alert for a non-JSON response). EC-2 leaves `null` open, which BR-8 settles as a type change. The BA task has no array rule for mixed types or for an empty baseline array (EC-1 covers only the response side). The BA task does not list the runner or the reviewer's decisions as out of scope.
Impact: a proposal built on EC-3 would raise alerts AC-8 forbids; the Out of Scope and FR-2 texts must state the runner exclusion.
Recommendation: the analyst corrects features/Response_Schema_Change_Alerts.md in /workspace/features (EC-3 limited to JSON root type changes; EC-2 per BR-8; array rules per the decisions below; runner out of scope in FR-2 and Out of Scope; target repository and MR references). This step does not edit that file: it is the analyst's input, kept whole.
### Gap-5
Description: The target repository conflicts between the BA task (GitHub bruno in "AI Context"; assets.engine.capgemini.com in "Technical Considerations") and the story. Already asked in the Start comment.
Impact: the story and the merge request sit on GitHub bruno; a move would change the target.
Recommendation: a person confirms (see Start comment).

## Risks
### Technical Risks
- Noisy alerts from polymorphic arrays and nullable fields (BA task risk) -> union rules (BR-8, EC-1) and ignore paths.
- The ZIP export zips `.schemas/` (ipc/collection.js:2591) -> included, decided (Question 2).
- Baseline files written by the main process while the watcher runs -> ignored by extension; add explicit ignore.
- Comparison of multi-MB responses in the renderer (QueryResult already warns at 10 MB, LargeResponseWarning) -> skip above a 10 MB constant (decided) and a maximum depth constant.
- Keyed by path, baselines must follow rename, move, delete, migration, OpenAPI sync deletion and clone (the list under Current Behaviour), or orphan. Baseline files are named without the request extension, so `.bru` to `.yml` migration does not orphan them.
- An explicit `.schemas` ignore is required in the watcher; without it the folder appears in the sidebar and is exported as an empty folder (see Current Behaviour).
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
packages/bruno-app/src/providers/ReduxStore/slices/collections/actions.js:588 (sendRequest; responseReceived at :672, :687, :706); packages/bruno-app/src/components/AppView/index.js:216 and CollectionApp/index.js:260 (direct responseReceived); packages/bruno-app/src/providers/ReduxStore/slices/collections/index.js:3622 (response set on the item); packages/bruno-app/src/components/ShareCollection/index.js:81 (proceed); packages/bruno-electron/src/ipc/collection.js:572 (save-request).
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
- Q1 size and depth limits: decided at Explore Review (pass 1 reviewer): option A, a 10 MB constant aligned with the existing threshold (QueryResult/index.js:125, LargeResponseWarning/index.js:59). A second constant defines the maximum depth, which the BA task asks for and pass 1 dropped.
- Q2 Postman and YAML exporters, bruno-cli, ZIP: decided: option A, the ZIP export includes `.schemas/`. Postman and YAML read Redux state, but the watcher puts the folder there (see Current Behaviour), so the explicit watcher ignore applies. The CLI skips `.json` files (Gap-1, closed).
- Q3 persistence of results across restarts: answered by BR-7 and EC-8 (in memory only for the first release). Decided: option A, a follow-up story.
- Runner: out of scope for the first release (decided at Explore Review). FR-2 and Out of Scope in the BA task must say so (Gap-6).
- Arrays (decided at Explore Review): store a set of types per path and report a type change only when a new type appears. If the baseline array was empty, do not report its items as added.
- BA task contradictions: EC-3 conflicts with AC-8 and AF-5 (Gap-6); EC-2 is settled by BR-8 as a type change; `null` handling follows BR-8.
- Decisions section of the BA task (storage, export flows, arrays and null, persistence, ignore rules, environments, CLI, UI placement): consistent with the code (see Existing Capabilities); taken as settled, except where the decisions above change it.

## Open Questions
### Question 1
Should the BA task's features/Response_Schema_Change_Alerts.md be corrected by the analyst before the proposal (EC-2, EC-3, array rules, Out of Scope and FR-2 for the runner, target repository and MR references: Gap-6 and Gap-5)? Options: A) the analyst corrects the file in /workspace/features, and the story takes the corrected file; B) the proposal follows the decisions in this exploration and the BA file stays as it is. Default: B. Blocks: no
