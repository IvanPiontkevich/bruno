# Brownfield Exploration: Response Comparison (Diff Mode)

Status: concluded
Pass: 1

## Discovery Context
### Feature Name
Response Comparison (Diff Mode), change `response-comparison-diff-mode`
### Source Feature Definition
features/Response_Comparison_Diff_Mode.md (AC prefix S1: S1/AC-1 to S1/AC-6)
### Discovery Goal
Find what "History" means in the code today, what a Compare Runs action touches (selection, data, rendering, masking, diff), what the existing diff and masking code can reuse, and what the BA task assumes that the code does not do.
### Repository Information
- Repository: bruno (https://github.com/IvanPiontkevich/bruno), docs repository of this story
- Branch: main (read at origin/main); story branch response_comparison_diff_mode
- Commit/SHA: origin/main 1e350cec9; story branch f0ad54c80 before this step
- Discovery Date: 2026-12-22
### Project Run
first. Project state: openspec/ present (initialised by this start); schema spec-driven; context empty; rules none; main specs 0; archived changes 0; active changes 0; explorations 0; feature files 1; implementation folders 0.
Name note: none.

## OpenSpec Context
### Change
response-comparison-diff-mode
### Affected Capabilities
Both capabilities are new: no folder under openspec/specs/ exists yet.
- new: `request-history-compare` - selection of two runs in the request history, the Compare Runs action, the Diff view (request and response sections, summary, navigation, display modes), the diff engine (structural JSON, text, binary), and the masking of sensitive values in the diff.
- read, unchanged: `request-timeline` (informal name for the existing per-request Timeline, no main spec) - the data it stores and renders must keep working (BA task "No regression in existing History behaviour").
Delta kinds for the proposal: ADDED only (no main spec exists to MODIFY). Existing code is extended in place, so the proposal lists it under Impact, not as a modified capability.
### Current Behaviour
- History is the per-request Timeline. A request run appends an entry `{ type: 'request', itemUid, timestamp, data: { request, response, timestamp } }` to `collection.timeline` when the response is received (packages/bruno-app/src/providers/ReduxStore/slices/collections/index.js:698-720). gRPC and WS events append other `type: 'request'` entries with `eventType` (same file, :745, :864-870, :3516, :3892, :4092).
- The Timeline view builds its list per item by filtering on `itemUid`, plus OAuth2 and scripted-request entries, sorted newest first by `timestamp` (packages/bruno-app/src/components/ResponsePane/Timeline/buildEntries.js, `buildTimelineEntries`). Each run is one expandable TimelineItem with Request and Response blocks (Timeline/TimelineItem/index.js, Request/index.js, Response/index.js).
- Only one entry is shown at a time per row; there is no selection, no checkbox, no second-run action (verified: no multi-select code in Timeline/).
- The Timeline is rendered from two places: the tab switch (packages/bruno-app/src/components/ResponsePane/index.js:182) and the no-response branch (:313-317).
- Clear: `clearTimeline` (collections/index.js:963) and `clearRequestTimeline` (:970), used by ResponsePane/ClearTimeline/index.js.
- Sent headers come from the timeline's `requestHeader` entries (packages/bruno-app/src/utils/timeline/index.js `sentHeadersFromTimeline`).
- Response size cap for rendering: `MAX_RENDERABLE_RESPONSE_BYTES = 50 * 1024 * 1024` (packages/bruno-app/src/utils/common/constants.js:6).
- Headers are rendered as raw `name`/`value` pairs with no masking (packages/bruno-app/src/components/ResponsePane/Timeline/TimelineItem/Common/Headers/index.js). No mask or redact call exists in Timeline/ or in the Headers component.
- Persistence: none found. The timeline is in the Redux collection state; no write of `timeline` was found in packages/bruno-electron/src/store or packages/bruno-filestore/src. Assumption: the history lives in memory for the app session only.
### Traceability Ids
Form for this story: `S1/AC-n` (AC prefix S1, from story.md). Main specs: none. Existing tests name no acceptance criteria (no ids exist yet to keep).
### Spec Drift
No main specs. Nothing to compare.

## Executive Summary
### Implementation Feasibility
Medium Complexity - the data and the diff libraries already exist, but selection, a new Diff view, masking of headers (absent today) and the diff engine are all new code in the app renderer.
### Recommended Approach
Keep the History data as it is and add the comparison in bruno-app: a selection state on the Timeline list, a Compare Runs action that reads the two `request` entries by timestamp, and a Diff view built on the already-present `diff` library (5.2.2) for text, with a small structural JSON comparison (sorted keys) for JSON bodies. Add a masking step for header values and secret variables in the diff, because the Timeline shows raw headers today. Keep the diff local and read-only (BA BR-6, Regulatory constraint).
### Estimated Change Surface
Medium - about 6-10 renderer files (Timeline list, a new Diff view folder, a diff utility module, masking helper) plus specs; no change to the electron main process or the request engine.

## Architecture Overview
### Relevant Domains
- Request history (Timeline): renderer Redux slice collections, component ResponsePane/Timeline.
- Diff: no existing module. Existing diff UI dependencies: `diff` 5.2.2 and `diff2html` (packages/bruno-app/package.json:46-47).
- Masking: a masking module exists for editors (packages/bruno-app/src/utils/common/masked-editor.js; components/MultiLineEditor/SecretEyeButton.js). It is not used by the Timeline.
### Existing Capabilities
Present, nothing reused yet: /workspace/knowledge/ does not exist ("Not present"). Main specs: none.
### High-Level Flow
Request run -> electron IPC (packages/bruno-electron/src/ipc/network/index.js:847 returns `timeline` from the request) -> renderer receives response -> collections slice appends `type: 'request'` entry -> ResponsePane/Timeline renders it. The compare flow would add: selection in Timeline -> Compare Runs -> diff engine over two entries' `request` and `response` -> Diff view.

## Relevant Files
### bruno-app: history (Timeline)
#### File
Path: packages/bruno-app/src/components/ResponsePane/Timeline/index.js
Purpose: list of history entries for one item (filters, chips, scroll persistence).
Relevance: place for the selection state and the Compare Runs action.
Potential Changes: selection checkboxes, selection counter, action button.
#### File
Path: packages/bruno-app/src/components/ResponsePane/Timeline/buildEntries.js
Purpose: builds the visible entries and sorts them by timestamp.
Relevance: source of run identity (timestamp) and the entry kinds (main, pre, post, oauth).
Potential Changes: none expected; compare only `type: 'request'` entries (main kind).
#### File
Path: packages/bruno-app/src/components/ResponsePane/Timeline/TimelineItem/index.js
Purpose: one run's row (method, URL, status, expand, Request/Response tabs). Uses `usePersistedState` keyed by `timeline-${timestamp}`.
Relevance: shows that a run is identified by its timestamp; expanded state is keyed the same way.
Potential Changes: none expected, or a checkbox added to the row.
#### File
Path: packages/bruno-app/src/components/ResponsePane/Timeline/TimelineItem/Common/Headers/index.js
Purpose: renders headers as raw name/value rows.
Relevance: no masking today; FR-8 and BR-5 need one for the diff (see Gap-1).
Potential Changes: none in this list; the diff view needs its own masked rendering.
#### File
Path: packages/bruno-app/src/components/ResponsePane/Timeline/TimelineItem/Response/index.js
Purpose: response meta (status, duration, size) and body block; body size limit via `isLoaded` (MAX_RENDERABLE_RESPONSE_BYTES, 50 MB).
Relevance: source of status, duration and size used by the metadata delta (FR-4).
Potential Changes: none expected.
### bruno-app: state
#### File
Path: packages/bruno-app/src/providers/ReduxStore/slices/collections/index.js
Purpose: writes the history entries (:698-720, :745, :864-870, :3516, :3892, :4092); `clearTimeline` (:963) and `clearRequestTimeline` (:970).
Relevance: the data the compare reads; the entry shape is the contract (see Data Model Analysis).
Potential Changes: none expected; a read-only selector is enough.
#### File
Path: packages/bruno-app/src/utils/timeline/index.js
Purpose: `sentHeadersFromTimeline` - headers actually sent per run.
Relevance: the request headers of a run should be read the same way the Timeline reads them (sent headers, not configured headers).
Potential Changes: none expected.
### bruno-app: response pane
#### File
Path: packages/bruno-app/src/components/ResponsePane/index.js
Purpose: Timeline tab (:182) and the no-response branch (:87 filter, :313-317).
Relevance: where Compare Runs and the Diff view are opened.
Potential Changes: entry point wiring.
### bruno-app: constants and utilities
#### File
Path: packages/bruno-app/src/utils/common/constants.js
Purpose: `MAX_RENDERABLE_RESPONSE_BYTES` (line 6, 50 MB).
Relevance: the BA's 1 MB and 5 MB thresholds are below this cap; the cap is for rendering the body, not for diffing.
Potential Changes: none expected.
#### File
Path: packages/bruno-app/src/utils/common/masked-editor.js
Purpose: existing masking helper for secret values in editors.
Relevance: candidate for reuse in the diff masking (FR-8). Its exact behaviour was not read in full: Assumption: it masks secret variable values for display.
Potential Changes: possibly reused, possibly a new helper for headers.
### bruno-electron: network IPC
#### File
Path: packages/bruno-electron/src/ipc/network/index.js
Purpose: returns the request/response (and `timeline` from the request, :847) to the renderer.
Relevance: data shape of a response; no change expected (diff runs in the renderer, BA constraint).
Potential Changes: none.
### Documentation and config
#### File
Path: packages/bruno-docs/ (contains package.json and readme.md)
Purpose: the documentation package of the repository.
Relevance: the BA's "User documentation and changelog updated" is a Documentation Impact.
Potential Changes: a page for Compare Runs once the team chooses where user docs live.

## Reusable Components
### Component
Name: diff (npm package, 5.2.2)
Location: packages/bruno-app/package.json:46
Purpose: text diff (line and word level).
Recommended Reuse: use for XML, HTML and plain text (FR-5). License review still open (BA Question 4 is answered as "already a dependency; license of the repo's package applies").
### Component
Name: diff2html 3.4.47
Location: packages/bruno-app/package.json:47
Purpose: renders unified diffs as HTML.
Recommended Reuse: optional; may not fit side-by-side with the Timeline's styling.
### Component
Name: CodeMirror 5.65.2
Location: packages/bruno-app/package.json:43; used by components/CodeEditor/index.js
Purpose: code viewer with syntax highlighting.
Recommended Reuse: viewer for the two bodies in the Diff view (BA "Code editor / viewer component").
### Component
Name: masked-editor helper
Location: packages/bruno-app/src/utils/common/masked-editor.js
Recommended Reuse: see Relevant Files.

## Existing Patterns
### Pattern
Description: history entries are plain objects in the Redux collections slice; the Timeline reads them with `useMemo` and filters by `itemUid` (bruno-app, ResponsePane/Timeline/index.js).
Reference Files: packages/bruno-app/src/components/ResponsePane/Timeline/index.js, packages/bruno-app/src/components/ResponsePane/Timeline/buildEntries.js
Reason for Reuse: the compare reads the same entries the list renders.
### Pattern
Description: UI state for a row is kept with `usePersistedState` keyed by the entry's timestamp (repo: bruno-app).
Reference Files: packages/bruno-app/src/components/ResponsePane/Timeline/TimelineItem/index.js
Reason for Reuse: a selection state can follow the same key rule.
### Pattern
Description: coding standards (CODING_STANDARDS.md at repo root): 2-space indent, single quotes, semicolons, no trailing commas, parentheses on arrow parameters, minimal diffs, behaviour-driven tests, no multi-line comment blocks.
Reference Files: CODING_STANDARDS.md, eslint.config.js
Reason for Reuse: every new file follows them; lint runs in CI (.github/workflows/lint-checks.yml).
### Pattern
Description: specs are colocated as `*.spec.js` next to the component (bruno-app jest config testMatch `src/**/*.spec.[jt]s?(x)`); existing examples: ResponsePane/Timeline/TimelineItem/Common/Body/index.spec.js, ResponsePane/RunnerTimeline/index.spec.js, utils/timeline/index.spec.js.
Reference Files: packages/bruno-app/jest.config.js
Reason for Reuse: new specs follow the same place and runner.

## Dependency Analysis
### Direct Dependencies
- Timeline list -> collections slice (`collection.timeline`), by itemUid.
- TimelineItem -> utils/timeline (`sentHeadersFromTimeline`).
- Response meta -> response `status`/`statusCode`, `duration`, `size`.
### Indirect Dependencies
- Renderer -> electron IPC (`timeline` and response data from packages/bruno-electron/src/ipc/network/index.js).
- Collection state -> file watcher and collection load (not changed by this story).
### External Libraries
- diff 5.2.2, diff2html 3.4.47, codemirror 5.65.2 (already present in bruno-app).
### Third-Party Services
None. BA constraint: no history data leaves the machine.

## Data Model Analysis
### Primary Entities
#### Entity
Name: collection.timeline entry (type `request`)
Fields: `type`, `collectionUid`, `folderUid`, `itemUid`, `requestUid`, `timestamp` (number, ms), `data: { request, response, timestamp }`; gRPC/WS entries add `eventType`, `data.eventData`.
Usage: the compare identifies a run by `itemUid` and `timestamp`; `request` holds method, url, headers, data; `response` holds status/statusCode, headers, data, size, duration, timeline.
Note: no id field. Two runs with the same timestamp cannot be told apart by key (see Gap-2).

## Configuration Analysis
### Existing Configuration
openspec/config.yaml: `context:` was empty (first run); `schema: spec-driven` and `rules:` (none) unchanged. Written in this pass: `context:` with the project facts and the traceability-ids line (old text: empty; new text: the block in openspec/config.yaml).
### New Configuration Requirements
None expected for the feature. The default length and size limits (Open Question 2) would be code constants.

## Documentation Impact
- packages/bruno-docs/ (readme.md, package.json): a Compare Runs section, once the user docs location is confirmed. The main repository readme.md is not changed by this story.

## Testing Analysis
### Existing Tests
- packages/bruno-app/src/utils/timeline/index.spec.js (sent headers).
- packages/bruno-app/src/components/ResponsePane/RunnerTimeline/index.spec.js.
- packages/bruno-app/src/components/ResponsePane/Timeline/TimelineItem/Common/Body/index.spec.js, .../Response/index.spec.js, .../Common/Status/index.spec.js.
- packages/bruno-app/src/providers/ReduxStore/slices/collections/timeline-routing.spec.js (timeline routing in the slice).
- E2E: tests/ (Playwright, npm run test:e2e); no history or timeline E2E folder found by name.
### Impacted Test Suites
- collections slice timeline tests (timeline-routing.spec.js) and the Timeline specs above: must keep passing (BA "No regression").
### New Tests Required
- Unit Tests: the diff engine (JSON structural with key order ignored, text diff, binary identical/differs, masking, failed-run handling), the selection rules (exactly two), the Compare Runs enablement.
- Integration Tests: the Timeline list with selection and the Diff view rendering from two timeline entries (jsdom, jest).
- Left to the test flow: the 1 MB / 5 MB render time and the 50 FPS scrolling of NFR, the progress indicator in a real browser (AC-6), and the E2E path of the Compare Runs flow.

## Gaps Identified
### Gap-1
Description: the BA task says sensitive values "stay masked in the diff, the same way they are masked in History today". The Timeline shows headers raw (Common/Headers/index.js renders `String(h.value)`); no masking exists in the Timeline path.
Impact: BR-5 and FR-8 require new masking code; AC-4 cannot pass with the existing History behaviour as the reference.
Recommendation: the diff masks by default; the masking rule is an Open Question (Question 4).
### Gap-2
Description: a history entry has no id; its key is `itemUid` plus `timestamp`, and React rows use the list index.
Impact: selection must hold the entry object or a composed key; two runs with the same timestamp would be ambiguous.
Recommendation: key selection by `itemUid` + `timestamp` and treat a duplicate as one entry (Assumption: timestamps are unique per item, not verified).
### Gap-3
Description: the Timeline is rendered by ResponsePane in two places (index.js:182 and :313-317) and only for the current item.
Impact: "Compare Runs" is only available within the current request's history; cross-request comparison (BA Question 1) needs a different data source (all collection.timeline entries).
Recommendation: same-request comparison first (default in Open Question 1).
### Gap-4
Description: history persistence is not found in the code (in memory per session, Assumption). BA "How long History keeps data" is unanswered.
Impact: runs are lost on restart; the compare cannot use older runs. Nothing to change in the feature.
Recommendation: note in the release documentation; no code.
### Gap-5
Description: no diff engine, no JSON structural diff and no Diff view exist. `diff` is a dependency but unused in packages/bruno-app/src for this purpose (not verified by a full search).
Impact: the core of FR-5 is new code.
Recommendation: as in Recommended Approach.

## Risks
### Technical Risks
- Large bodies (AC-6, 5 MB) in CodeMirror and the `diff` library on the main thread; mitigation: compute in a Web Worker or chunked, show a progress indicator (BA EC-1).
- Structural JSON diff on nested arrays: array order is significant by default (BR-3); mitigation: deterministic key sorting, path output as `$.a.b[2]`.
- Timeline entries have no id (Gap-2).
### Performance Risks
- Rendering 10 000 diff lines at 50 FPS (NFR); mitigation: virtualised list or only changed hunks rendered.
### Security Risks
- A masking regression would show secrets (BA security risk). Headers are not masked in the Timeline today (Gap-1). Mitigation: a dedicated masking test set, and the diff's masking applied before any value is rendered.
- Logging: analytics and error logs must not include body content (NFR Auditability).
### Operational Risks
- Users expect export or ignore rules at once (BA scope risk); they are Out of Scope, so the diff view says so.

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
- Q1 cross-request comparison: open: Question 1 (default: same request only, with a warning when they differ).
- Q2 export or sharing: answered by Out of Scope in the BA task (not in this release).
- Q3 maximum payload size and truncation: open: Question 2.
- Q4 diff library and licence: answered in part - `diff` 5.2.2 is already a dependency of bruno-app (packages/bruno-app/package.json:46); the licence check is a task for Apply (not a question).
- Q5 Diff view placement and third selection: open: Question 3.
- Q6 array order: answered by BR-3 (array order is significant by default); "ignore array order" is Out of Scope in the BA task.
- Missing masking in History: contradicts S1/AC-4 premise (Gap-1); open: Question 4.

## Open Questions
### Question 1
Should Compare Runs allow two runs of different requests or endpoints?
Options: A) same request only (BA EC-3 "block"), B) allow with a warning "Runs belong to different requests".
Default: A. Blocks: no
### Question 2
What is the size limit for a full body diff, and what happens above it?
Options: A) full diff up to 5 MB, a truncated diff with a warning above it, B) full diff up to 50 MB (MAX_RENDERABLE_RESPONSE_BYTES), no truncation.
Default: A. Blocks: no
### Question 3
Where does the Diff view open, and what happens when a third run is selected?
Options: A) a dedicated panel in the response pane, third selection blocked with a notice, B) a modal, third selection replaces the oldest selection.
Default: A. Blocks: no
### Question 4
Which values are masked in the diff, given that History does not mask headers today (Gap-1)?
Options: A) mask Authorization, Cookie, Set-Cookie, API key and secret variable values in headers and bodies, B) mask only secret environment variables, as the editors do.
Default: A. Blocks: no
