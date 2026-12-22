# Brownfield Exploration: Response Comparison (Diff Mode)

Status: concluded
Pass: 3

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
- new: `request-history-compare` (HTTP entries only; gRPC and WS entries are out of scope, reviewer pass 2) - selection of two runs in the request history, the Compare Runs action, the Diff view (request and response sections, summary, navigation, display modes), the diff engine (structural JSON, text, binary), and the masking of sensitive values in the diff.
- read, unchanged: `request-timeline` (informal name for the existing per-request Timeline, no main spec) - the data it stores and renders must keep working (BA task "No regression in existing History behaviour").
Delta kinds for the proposal: ADDED only (no main spec exists to MODIFY). Existing code is extended in place, so the proposal lists it under Impact, not as a modified capability.
### Current Behaviour
- History is the per-request Timeline. A request run appends an entry `{ type: 'request', itemUid, requestUid, timestamp, data: { request, response, timestamp } }` to `collection.timeline` when the response is received (packages/bruno-app/src/providers/ReduxStore/slices/collections/index.js:698-720; `requestUid` at :715, set per run in `initRunRequestEvent` at :3427). gRPC and WS events append other `type: 'request'` entries with `eventType` (same file, :745, :864-870, :3516, :3892, :4092).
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
Keep the History data as it is and add the comparison in bruno-app, for HTTP entries only: a selection state on the Timeline list keyed by the run key (`requestUid` of `type: 'request'` entries, with a fallback key for runs whose uid was cleared, see Data Model Analysis), a Compare Runs action in the toolbar and a row context menu (Gap-7), and a Diff view in a modal (Question 3). The Request section reuses the VisualDiffViewer section components through an adapter, because the history request holds `headers` as an object and no `params` array (see Reusable Components). The Response section reuses the SpecDiffModal rows and change navigation, fed by a text diff from `diff` 5.2.2 (the AiChatSidebar DiffView pattern) for text bodies and a small structural JSON comparison (sorted keys, path output) for JSON. Masking has two parts, both applied before any value is rendered: name rules (Authorization, Cookie, Set-Cookie, API key, and the sensitive query parameters and URL values) move from bruno-electron's ai/context.js into @usebruno/common, and value-based masking masks the current values of secret environment variables wherever they occur, because history stores interpolated values that a name rule cannot see (Question 4). Limit: a secret changed since the run, or removed from the environment, is not matched. Keep the diff local and read-only (BA BR-6, Regulatory constraint).
### Estimated Change Surface
Medium - about 6-10 renderer files (Timeline list and row menu, a new Diff view folder, a diff utility module with the VisualDiffViewer adapter, the value-based masking helper) plus specs, the moved masking rules in packages/bruno-common and their re-import in packages/bruno-electron/src/ipc/ai/context.js; no change to the request engine or the IPC behaviour.

## Architecture Overview
### Relevant Domains
- Request history (Timeline): renderer Redux slice collections, component ResponsePane/Timeline.
- Diff: no existing module for history runs. Existing diff UI dependencies: `diff` 5.2.2 and `diff2html` (packages/bruno-app/package.json:46-47). Display components reused: VisualDiffViewer sections, SpecDiffModal rows and change navigation, AiChatSidebar DiffView (see Reusable Components).
- Masking: the name-based rules (headers, parameters, body keys, secret variables) are in packages/bruno-electron/src/ipc/ai/context.js (main process, CommonJS; used by the AI surfaces and app/mock-server/mock-rule-matcher.js). The current values of secret variables come from getEnvironmentVariablesMasked (packages/bruno-app/src/utils/collections/index.js:1297, filter on `variable.secret` at :1315), which the value-based masking reuses. The editor masking in packages/bruno-app/src/utils/common/masked-editor.js hides content in CodeMirror and has no name rules. The Timeline uses none of them.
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
Potential Changes: selection checkboxes, selection counter, action button, row context menu (Compare selected, Compare with..., Gap-7).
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
Purpose: MaskedEditor class; masks editor content with a mask character through CodeMirror marks.
Relevance: not reused. It is bound to a CodeMirror instance, works on the editor's text and has no name rules, so it cannot mask header, query or URL values in the diff (reviewer pass 2: evaluated, rejected; see Gap-1).
Potential Changes: none.
#### File
Path: packages/bruno-electron/src/ipc/ai/context.js (lines 12-76: SENSITIVE_HEADER_PATTERNS, REDACTED_VALUE, isSensitiveName, maskValue, buildRedactionPolicy)
Purpose: name-based redaction rules, used by the AI surfaces (ipc/ai/chat.js, script-prompts.js, autocomplete-prompts.js, index.js) and by app/mock-server/mock-rule-matcher.js.
Relevance: the rules the diff masking must share (FR-8, BR-5). It is CommonJS in the Electron main process, so the renderer cannot require it.
Potential Changes: move the rules to a shared module and re-import them here. The response-shape and prompt-formatting functions stay here.
#### File
Path: packages/bruno-common/src/ (new module, for example src/redaction/)
Purpose: the browser-safe base package of bruno-app and bruno-electron: zero runtime dependencies, no Node built-ins (.claude/rules/architecture.md, guardrail 1). It has no redaction code today (checked).
Relevance: the shared package both sides already depend on that the rules can live in.
Potential Changes: new pure functions: the header, key and variable name rules, the policy subset of buildRedactionPolicy, maskUrl (values of sensitive query parameters in the URL string) and maskQueryParams.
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
Recommended Reuse: not reused (see Relevant Files, Gap-1).
### Component
Name: SpecDiffModal (OpenAPI sync)
Location: packages/bruno-app/src/components/OpenAPISyncTab/SpecDiffModal/ (index.js, buildRows.js, DiffRow.js, highlightCache.js)
Purpose: a virtualised (react-virtuoso) unified-diff viewer with Next/Previous change navigation (wrapIndex), fed by Diff2Html's parse output.
Recommended Reuse: buildRows, DiffRow, highlightCache and the change navigation for the body section and FR-6 (Next/Previous, 10 000 lines at 50 FPS). Its modal is not reused; its input is a unified-diff string, so the rows are built from the new body diff.
### Component
Name: VisualDiffViewer (Git)
Location: packages/bruno-app/src/components/Git/VisualDiffViewer/ (VisualDiffUrlBar, VisualDiffParams, VisualDiffHeaders, VisualDiffAuth, VisualDiffBody, utils/diffUtils.js, utils/bruUtils.js)
Purpose: a request diff of two requests: URL bar, params, headers, auth and body sections, each with a status (DIFF_STATUS added, deleted, modified, unchanged) and a word-level line diff (diffUtils.js). Used today by OpenAPISyncTab/EndpointChangeSection/EndpointVisualDiff.js.
Recommended Reuse: the Request section (FR-3) through an adapter, and diffUtils for word-level highlighting of modified lines. Finding (pass 3, replaces the pass 2 assumption): the history request is `requestSent` (packages/bruno-electron/src/ipc/network/index.js:1024-1030) with `url`, `method`, `headers` as an object, `data` and `dataBuffer`, and no `params` or `body.mode`. The sections read arrays: VisualDiffHeaders.js:5-20 calls `forEach` and `map` on `request.headers`, so passing the object would throw; VisualDiffParams.js:5 reads `request.params`; VisualDiffBody.js:24-31 reads `request.body.mode`. The adapter builds `headers` as an array of `{ name, value }` (header names matched case-insensitively, BR-4), `params` as query pairs parsed from the URL (type `query`) and an empty path list, and `body` with `mode` taken from the content type, all inside the story's diff utility module. Apply tests the adapter output against these three sections.
### Component
Name: DiffView (AI chat)
Location: packages/bruno-app/src/components/AiChatSidebar/DiffView/index.js (StyledWrapper.js)
Purpose: a line diff of two texts with diffLines from the `diff` package, collapsed unchanged context (CONTEXT_LINES 2, EXPAND_CHUNK_SIZE 20) and added and removed counts. It is the only existing use of `diff` in bruno-app.
Recommended Reuse: diffLines and the collapsed-context pattern for the text diff of bodies (FR-5). Its accept and reject buttons are not used.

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
- Masking rules -> packages/bruno-electron/src/ipc/ai/context.js (name rules). Decision (reviewer pass 2): move them to @usebruno/common (browser-safe, zero runtime dependencies; bruno-app and bruno-electron both depend on it), re-export from context.js so the AI surfaces and mock-rule-matcher keep their behaviour. Rejected: masked-editor.js (CodeMirror-bound, no name rules) and a copy inside bruno-app (drift from the main process rules).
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
Usage: the run key of an HTTP entry is `requestUid` with `type === 'request'` (pass 3): `requestUid` is set per run by initRunRequestEvent (collections/index.js:3427) and copied to the entry at :715; the lookup must also filter on `type === 'request'`, because scripted-request entries (`type: 'scripted-request'`, :3517-3521) carry the same uid. `request` (the `requestSent` object: url, method, headers as an object, data, dataBuffer, timestamp) holds the request; `response` holds status/statusCode, headers, data, size, duration, timeline.
Note: no id field. `requestCancelled` (collections/index.js:665-683) clears `item.requestUid` (:680) for a run without a stream, so a cancelled run is selectable only through its entry's own `requestUid` or the fallback key (Gap-2). gRPC and WS entries are out of scope.

## Configuration Analysis
### Existing Configuration
openspec/config.yaml: `context:` was empty (first run); `schema: spec-driven` and `rules:` (none) unchanged. Written in pass 1: `context:` with the project facts and the traceability-ids line (old text: empty; new text: the block in openspec/config.yaml). Changed in pass 2 (reviewer request, Gap-2): the sentence "Entries have no id; a run is identified by itemUid and timestamp." became "Entries have no id of their own; an HTTP run is identified by requestUid (set per run by initRunRequestEvent in the collections slice), with itemUid and timestamp alongside." No other line changed; schema and rules unchanged.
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
- E2E (Playwright, tests/, npm run test:e2e): tests/request/timeline/ (timeline-scoped-request-attribution, timeline-runrequest-network-error, timeline-runrequest-skip, timeline-nested-runrequest, timeline-scripted-requests, timeline-url-update .spec.ts); tests/response/timeline-headers/timeline-headers.spec.ts with its helper tests/utils/page/timeline-headers.ts; tests/response/response-time.spec.ts. Corrected in pass 2: pass 1 found no timeline E2E suite.
- packages/bruno-electron/src/ipc/ai/context.spec.js (masking rules, moved by this story).
### Impacted Test Suites
- collections slice timeline tests (timeline-routing.spec.js) and the Timeline specs above: must keep passing (BA "No regression").
- E2E suites listed under Existing Tests (tests/request/timeline/, tests/response/timeline-headers/, tests/response/response-time.spec.ts): impacted by the Timeline changes; the story flow never runs E2E, so they go under "Left to the test flow" in proposal.md.
- context.spec.js (bruno-electron) and the bruno-common specs of the moved rules: must pass after the move.
### New Tests Required
- Unit Tests: the diff engine (JSON structural with key order ignored, text diff, binary identical/differs, masking, failed-run handling), the selection rules (exactly two), the Compare Runs enablement; masking of headers, body keys, query parameters and URL values in bruno-common, next to the moved name rules; value-based masking of secret variable values (pass 3); the VisualDiffViewer adapter (object headers to arrays, URL query to params, case-insensitive header match, BR-4); the run key (requestUid with type 'request', scripted entries excluded, fallback key for an entry without uid, AF-3).
- Integration Tests: the Timeline list with selection and the Diff view rendering from two timeline entries (jsdom, jest).
- Left to the test flow: the 1 MB / 5 MB render time and the 50 FPS scrolling of NFR, the progress indicator in a real browser (AC-6), and the E2E path of the Compare Runs flow.

## Gaps Identified
### Gap-1
Description: the BA task says sensitive values "stay masked in the diff, the same way they are masked in History today". The Timeline shows headers raw (Common/Headers/index.js renders `String(h.value)`); no masking exists in the Timeline path.
Impact: BR-5 and FR-8 require new masking code; AC-4 cannot pass with the existing History behaviour as the reference.
Recommendation: the diff masks by default; the masking rule is answered by the reviewer (Question 4, option A plus URL and query parameters). Pass 3 adds value-based masking of the current secret variable values (Architecture Overview, Risks): a name rule cannot see a secret under a neutral variable name, because history stores the interpolated value.
### Gap-2
Description: a history entry has no id of its own, but each HTTP run carries a `requestUid` set when the run starts (packages/bruno-app/src/providers/ReduxStore/slices/collections/index.js:3427, initRunRequestEvent; copied to the entry at :715). Rows still use the list index as React key, and TimelineItem keeps its expanded state keyed by `timestamp`.
Impact: selection and the Compare Runs lookup use the run key; the row key and the timestamp-keyed expanded state are unchanged.
Recommendation (pass 3, reviewer): key the selection by `requestUid` and resolve both entries from collection.timeline with `type === 'request'`, so scripted-request entries that share the uid are never picked. A cancelled run's entry keeps the uid it got when its request-sent event arrived (:3517-3521); what `requestCancelled` clears is `item.requestUid` (:680), so any lookup through the item fails for it. Fallback key (AF-3): when an entry has no `requestUid` at all (a run whose request-sent event never arrived), its key is `{itemUid}:{timestamp}`. Such a run stays selectable, its response section shows the error or cancellation (BA AF-3), and the lookup uses the fallback only when `requestUid` is absent on the entry. Limit: the fallback key is not unique when two runs of one item share a timestamp in the same millisecond; Apply adds a test and a counter in that case.
### Gap-3
Description: the Timeline is rendered by ResponsePane in two places (index.js:182 and :313-317) and only for the current item.
Impact: "Compare Runs" is only available within the current request's history; cross-request comparison (BA Question 1) needs a different data source (all collection.timeline entries).
Recommendation: same-request comparison only (Question 1, answered A by the reviewer in pass 2).
### Gap-4
Description: history persistence is not found in the code (in memory per session, Assumption). BA "How long History keeps data" is unanswered.
Impact: runs are lost on restart; the compare cannot use older runs. Nothing to change in the feature.
Recommendation: note in the release documentation; no code.
### Gap-5
Description: no JSON structural diff and no request-history Diff view exist, and no code compares two history entries. The display layer exists in part (pass 2 correction of pass 1, which said `diff` was unused): packages/bruno-app/src/components/AiChatSidebar/DiffView/index.js uses `diffLines` from `diff` with collapsed context; OpenAPISyncTab/SpecDiffModal has the virtualised rows and change navigation; Git/VisualDiffViewer has the request-section components and word-level diffUtils (see Reusable Components).
Impact: the JSON structural comparison (FR-5, BR-3, BR-4) and the history wiring are new code. The Diff view's display work is largely reused, which lowers the complexity of the view, not of the engine.
Recommendation: reuse the VisualDiffViewer section components for the Request section through the adapter in Reusable Components, the AiChatSidebar/DiffView diffLines pattern for text bodies, and the SpecDiffModal rows and change navigation for the body and FR-6; write the JSON structural comparison as new code in a diff utility module.

### Gap-6
Description: the BA NFR asks for analytics events `history_compare_opened`, `history_compare_mode_changed`, `history_compare_no_diff`. The app has no usage tracking: packages/bruno-app/src/providers/App/useTelemetry.js:6 says so, and its only event is `start`.
Impact: the events cannot be sent without new tracking, which the app does not have.
Recommendation: drop the three events from the story (reviewer pass 2: drop or open question; dropped). The NFR rule that diff errors are logged with size and content type only still applies (Risks, Security).

### Gap-7
Description: the BA task requires a Compare with... entry in a row context menu (FR-2 "toolbar and context menu", AF-4 "Compare with... then pick a second entry from a filtered list"). No context menu exists on Timeline rows or the ResponsePane history: packages/bruno-app/src/components/ResponsePane/Timeline/TimelineItem/index.js has no menu, and a search for "Compare" in ResponsePane and Timeline finds no compare action (pass 3; ResponsePane/index.js has an unrelated context menu).
Impact: FR-2 and AF-4 need a new menu on the row, with its own list filter (the entries of the same item), and a test that opens it. Not in the Timeline's current behaviour, so it adds one component.
Recommendation: build the row menu with the existing menu pattern used in the sidebar (components/Sidebar/Collections/Collection/CollectionItem/CollectionItemRow/index.jsx), with Compare selected and Compare with..., both reading the same run key. The toolbar button is the primary entry; the menu is additive.

## Risks
### Technical Risks
- Large bodies (AC-6, 5 MB) in CodeMirror and the `diff` library on the main thread; mitigation: compute in a Web Worker or chunked, show a progress indicator (BA EC-1).
- Structural JSON diff on nested arrays: array order is significant by default (BR-3); mitigation: deterministic key sorting, path output as `$.a.b[2]`.
- Timeline entries have no id of their own; the run key is `requestUid` with `type === 'request'`, and a fallback key for entries without one (Gap-2). A scripted-request entry sharing the uid would be picked by a lookup that ignores `type`.
- Header shape: the history request holds headers as an object, while the VisualDiffViewer sections need arrays (VisualDiffViewer adapter, Reusable Components). A direct reuse throws.
### Performance Risks
- Rendering 10 000 diff lines at 50 FPS (NFR); mitigation: virtualised list or only changed hunks rendered.
### Security Risks
- A masking regression would show secrets (BA security risk). Headers are not masked in the Timeline today (Gap-1). Mitigation: a dedicated masking test set, and the diff's masking applied before any value is rendered.
- Value-based masking (pass 3): the current values of enabled secret variables are masked wherever they occur in the diff, because history stores the interpolated value and a name rule cannot see a secret under a neutral name. Limit, to state in the release documentation: a secret changed since the run, or removed from the environment, is not matched, so its old value can still show; the name rules still apply to the same run.
- URL and query parameters: a secret in a query string (for example `?api_key=...`) is shown raw in the Timeline URL (TimelineItem/index.js:159, :175) and the AI context does not mask the URL string either (ipc/ai/context.js:235). Mitigation: maskUrl and maskQueryParams in the shared module (Question 4).
- Logging: error logs must not include body content (NFR Auditability); analytics are dropped (Gap-6).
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
- Q1 cross-request comparison: answered by the reviewer: Question 1, A (same request only).
- Q2 export or sharing: answered by Out of Scope in the BA task (not in this release).
- Q3 maximum payload size and truncation: answered by the reviewer: Question 2, A (full diff up to 5 MB, truncated above).
- Q4 diff library and licence: answered in part - `diff` 5.2.2 is already a dependency of bruno-app (packages/bruno-app/package.json:46); the licence check is a task for Apply (not a question).
- Q5 Diff view placement and third selection: answered by the reviewer: Question 3, a modal, and a third selection is blocked.
- Q6 array order: answered by BR-3 (array order is significant by default); "ignore array order" is Out of Scope in the BA task.
- Missing masking in History: contradicts S1/AC-4 premise (Gap-1); answered by the reviewer: Question 4, A plus URL and query parameters.

## Open Questions
### Question 1
Should Compare Runs allow two runs of different requests or endpoints?
Options: A) same request only (BA EC-3 "block"), B) allow with a warning "Runs belong to different requests".
Default: A. Reviewer answer (pass 2): A. Blocks: no
### Question 2
What is the size limit for a full body diff, and what happens above it?
Options: A) full diff up to 5 MB, a truncated diff with a warning above it, B) full diff up to 50 MB (MAX_RENDERABLE_RESPONSE_BYTES), no truncation.
Default: A. Reviewer answer (pass 2): A. Blocks: no
### Question 3
Where does the Diff view open, and what happens when a third run is selected?
Options: A) a dedicated panel in the response pane, third selection blocked with a notice, B) a modal, third selection replaces the oldest selection.
Default: A. Reviewer answer (pass 2): a modal, and a third selection is blocked (the modal of option B, the block of option A). Blocks: no
### Question 4
Which values are masked in the diff, given that History does not mask headers today (Gap-1)?
Options: A) mask Authorization, Cookie, Set-Cookie, API key and secret variable values in headers and bodies, B) mask only secret environment variables, as the editors do.
Default: A. Reviewer answer (pass 2): A, plus URL and query parameters (sensitive query parameters are masked in the URL and in the Request section). Blocks: no
