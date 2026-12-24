Issue: https://github.com/IvanPiontkevich/bruno/issues/3
Docs repository: https://github.com/IvanPiontkevich/bruno

# Business Feature Definition: Response Schema Change Alerts

## AI Context

### Repository
https://github.com/IvanPiontkevich/bruno

### Business Intent
Give Bruno users lightweight, built-in API contract validation: a user saves the structure (schema) of a known-good response as a baseline, and Bruno automatically flags any structural drift in later executions. The goal is to surface breaking API changes as early as possible, during everyday request execution, and before collections are exported, without requiring a dedicated contract-testing solution such as Pact.

### Primary User
- Backend developers who build and change APIs and run requests in Bruno while developing.
- QA engineers who maintain Bruno collections for regression and integration checks.
- Frontend and integration developers who consume APIs and need to know when a response shape changes.

### User Goal
- Capture "what the response should look like" once, with a single action.
- Be told immediately and clearly when a response no longer matches that shape: which fields were added, removed, or changed type.
- Silence noise from fields that are expected to vary (timestamps, IDs, dynamic metadata).
- Avoid exporting a collection whose requests currently return responses that break their saved baselines.

### Success Metrics
- Adoption: share of active collections with at least one saved schema baseline.
- Detection: number of schema drift alerts raised per week, and share acknowledged or acted on (baseline updated, issue raised, or path ignored).
- Noise: share of alerts dismissed via "ignore path" (a high value indicates noisy detection that needs tuning).
- Time saved: reduction in reported time to identify the root cause of API regressions (survey or team feedback).
- Quality: no measurable increase in request execution time (see Non-Functional Requirements).

### Constraints
- Technical constraints
  - Bruno is a local-first, file-based API client; baselines must be stored in a way that fits this model (plain files, version-control friendly, no mandatory cloud service).
  - Schema inference and comparison must run locally and must not noticeably slow down request execution or response rendering.
  - The first version targets JSON response bodies; other content types need separate handling.
- Business constraints
  - The feature must stay lightweight: it is not a replacement for full contract-testing tools and must not require a schema-authoring workflow (OpenAPI, JSON Schema) to be useful.
  - It must fit the existing Bruno UX (request pane, response pane, collection settings, export flow) and not add friction for users who do not use it.
- Regulatory constraints
  - Baselines store structure (field names and types), not response values, so that sensitive data (personal data, tokens, secrets) is not persisted to disk or committed to repositories.

### Known Unknowns
- Missing requirements
  - Exact size and depth limits for comparison, and whether they are a constant or a user preference.
- Pending decisions
  - Whether non-JSON responses (XML, GraphQL errors, plain text) are in scope for a later phase.
  - Whether comparison results should be persisted across app restarts in a later phase.
- Open investigations
  - Performance of schema inference on large responses (several MB, deep nesting, large arrays) in the renderer.
- Resolved by exploration (MR !6, Explore pass 1): baseline storage, export flows, array and null rules, result persistence, ignore wildcards. See "Decisions" under Open Questions.

---

# Feature: Response Schema Change Alerts

## Summary

### Feature Description
Users can save the structure of a request's response as a **schema baseline**. On every later execution of that request, Bruno infers the schema of the new response, compares it with the baseline, and highlights any **added**, **removed**, or **type-changed** fields. Users can mark selected paths or fields as **ignored** so expected variation does not trigger alerts. Before a collection is **exported**, Bruno warns the user about requests whose latest response no longer matches its baseline.

### Business Problem
Backend teams often introduce breaking API changes unintentionally: a field is renamed, removed, becomes nullable, or changes type (e.g. number to string). Today Bruno users only discover such changes indirectly, when an assertion or test script fails, when a consumer integration breaks, or when someone notices the difference by reading the response manually. Investigating these regressions is slow because nothing tells the user *what* structurally changed and *since when*.

### Business Value
- Identifies breaking API changes before they reach consumers or production environments.
- Reduces regression investigation time for backend and QA teams by pointing directly at the changed fields.
- Improves API quality by providing lightweight contract validation without requiring a dedicated solution such as Pact.
- Helps teams maintain backward compatibility across API versions and deployments.

### Success Criteria
- A user can save a baseline for a request in one action from the response pane.
- After a structural change in the API, the next execution of the request shows a schema change alert that lists every added, removed, and type-changed field with its path.
- Ignored paths never produce alerts.
- Exporting a collection (ZIP, OpenCollection YAML, Postman) with mismatched requests shows a warning listing those requests before the action completes.
- Schema comparison adds no user-noticeable delay to request execution for typical responses (see Performance).

---

## Current State

### Existing Behavior
- Current functionality
  - Users execute requests and see the response body, headers, status, and timing in the response pane.
  - Users can write assertions and test scripts to validate specific values or fields.
  - Responses are kept in memory only (`item.response` in the Redux collections slice); nothing about the response structure is persisted.
  - The only diff code on `main` is the OpenAPI sync text diff (`diff` / `diff2html`), which is line-based. The Response Comparison (Diff Mode) feature is not on `main` (separate story, MR !4).
  - Collections are exported through the ShareCollection dialog: ZIP, OpenCollection YAML, and Postman. There is no separate "share" action and no folder export.
- Current workflow
  - To detect a structural change, a user must either write explicit assertions for each field or manually compare the current response with a previous one.
- Current limitations
  - There is no notion of an "expected response structure" for a request.
  - Value-level diffs mix structural changes with expected data changes (IDs, timestamps), which makes real breaking changes hard to spot.
  - Export does not consider whether requests currently behave as expected.

### Pain Points
- Developers discover breaking changes late, after tests fail or downstream integrations break.
- Writing and maintaining field-by-field assertions for every request is time-consuming and is rarely done for complete response shapes.
- Root-cause analysis of regressions takes long because there is no record of the previously valid structure.
- Teams share or export collections without knowing that some requests already return a different structure, which spreads outdated expectations to consumers.

---

## Proposed Solution

### Proposed Behavior
1. **Save baseline.** From the response pane of a successful response, the user selects "Save as schema baseline". Bruno infers the schema of the JSON body (field paths, types, nullability, array item structure) and stores it with the request. Values are not stored.
2. **Automatic comparison.** On every subsequent execution of a request that has a baseline, Bruno infers the new response schema and compares it with the baseline.
3. **Highlight changes.** If differences exist, the response pane shows a schema change alert (badge plus a details panel) listing each change by type:
   - **Added** – path exists in the response but not in the baseline.
   - **Removed** – path exists in the baseline but not in the response.
   - **Type changed** – path exists in both, but the type differs (including change to or from `null`).
4. **Ignore paths.** The user can ignore a path or field directly from an alert entry or manage an ignore list in the request's schema settings. Ignored paths, and their children, are excluded from comparison.
5. **Resolve.** For each alert the user can: accept the new structure (update baseline), ignore the affected path, or leave the alert open.
6. **Pre-export warning.** When the user starts any export in the ShareCollection dialog (ZIP, OpenCollection YAML, Postman), Bruno checks the latest comparison result, from the current app session, of each request with a baseline. If any request is in a mismatched state, a warning dialog lists those requests and lets the user cancel, review, or continue.

### User Impact
- Users get contract-style protection with a single click instead of writing assertions for every field.
- Structural changes are visible immediately after the request is sent, in the place where users already look at the response.
- Noise is controllable through ignore rules, so alerts stay meaningful.
- Users who do not save baselines see no change in behavior.

---

## Functional Requirements

### FR-1 Save response schema snapshot
The system shall allow the user to save the schema of the current JSON response of a request as its baseline. The schema shall include, for every path: the field name, the JSON type (`string`, `number`, `boolean`, `object`, `array`, `null`), and, for arrays, the inferred structure of their items. The system shall not persist response values in the baseline.

### FR-2 Detect schema changes on execution
On every execution of a request that has a baseline, the system shall infer the schema of the new response and compare it with the baseline, classifying each difference as **added**, **removed**, or **type changed**, identified by its full path (e.g. `data.items[].price`).

### FR-3 Highlight detected changes
The system shall display a visible indicator in the response pane when differences are detected, and a details view that lists all differences grouped by change type, showing the path, the baseline type, and the current type. When no differences are detected, the system shall show that the response matches the baseline.

### FR-4 Ignore selected paths or fields
The system shall allow the user to mark paths or fields as ignored, both from an alert entry and from a schema settings view, and to remove them again. Ignored paths, including all their nested paths, shall be excluded from comparison results and alerts.

### FR-5 Manage baseline
The system shall allow the user to view the saved baseline, replace it with the current response schema ("Update baseline"), and delete it. Updating or deleting a baseline shall require confirmation.

### FR-6 Warn before export
Before completing any export option of the ShareCollection dialog (ZIP, OpenCollection YAML, Postman), the system shall check whether any request in the collection with a baseline has an unresolved schema mismatch in its latest execution in the current app session, and if so show a warning listing those requests, with options to cancel, review, or continue anyway.

### FR-7 Persist baselines with the collection
Baselines and ignore rules shall be stored in a dedicated folder inside the collection (e.g. `.schemas/`) that mirrors the request paths, as human-readable files with deterministic, sorted serialization, so that they can be committed, reviewed, and shared together with the requests. Files shall be written through the Electron main process with an atomic write. The collection watcher, bruno-cli, and exporters shall not treat these files as requests.

### FR-8 Keep baselines in sync with requests
When a request is renamed, moved, or deleted in Bruno, the system shall rename, move, or delete its baseline file accordingly, so that no orphaned baselines remain.

---

## User Flow

### Main Flow

1. User sends a request and receives a valid JSON response.
2. User selects "Save as schema baseline" in the response pane.
3. System infers the response schema, stores it as the request's baseline, and confirms the save.
4. Later, the API changes and the user sends the same request again.
5. System infers the new schema and compares it with the baseline.
6. System shows a schema change alert with the list of added, removed, and type-changed fields.
7. User reviews the changes and chooses to update the baseline, ignore specific paths, or leave the alert open and report the issue to the API owner.

### Alternative Flows

#### AF-1 Response matches baseline
At step 5 no differences are found (or all differences are in ignored paths). The system shows a "matches baseline" status and no alert.

#### AF-2 Ignore a noisy field
At step 7 the user selects "Ignore this path" on an alert entry (e.g. `meta.generatedAt`). The system adds the path to the request's ignore list, re-evaluates the comparison, and removes the entry from the alert.

#### AF-3 Accept the new structure
At step 7 the user selects "Update baseline". After confirmation, the system replaces the baseline with the current schema and clears the alert.

#### AF-4 Export with mismatched requests
The user starts an export in the ShareCollection dialog while one or more requests have open schema mismatches from the current session. The system shows a warning listing those requests. The user can cancel, open a listed request to review it, or continue the export.

#### AF-5 Response cannot be compared
The response is not JSON, is empty, or cannot be parsed. The system does not run the comparison and shows an informational message that schema comparison is not available for this response. No alert is raised.

---

## Business Rules

### BR-1 One baseline per request
A request has at most one active baseline. Saving a new baseline replaces the existing one after confirmation.

### BR-2 Structure only
A baseline contains field paths and types only. Response values are never stored as part of the baseline.

### BR-3 Change classification
- A path present in the response and missing in the baseline is **added**.
- A path present in the baseline and missing in the response is **removed**.
- A path present in both with different types is **type changed**. A change between a type and `null` counts as a type change.
- Field order in objects is not a change.

### BR-4 Ignore rules take precedence
An ignored path, and all paths nested under it, never produce an alert, regardless of the type of change.

### BR-5 Baselines are saved only from successful JSON responses
A baseline can be saved only from a response with a parseable JSON body. Saving from a non-2xx response is allowed only after an explicit confirmation, because error responses usually have a different structure.

### BR-6 Warnings do not block
Schema change alerts and pre-export warnings inform the user but do not block execution or export. The user can always continue.

### BR-7 Comparison results live for the session
The latest comparison result of each request is kept in memory only. After an app restart, requests are treated as "not checked" until they are executed again, and are not listed in the pre-export warning.

### BR-8 Arrays and null
Array items are compared as one item schema built as the union of all item structures. A change between a type and `null` is a type change. Ignore rules use exact paths only (no wildcards); ignoring a path also ignores all its nested paths.

---

## Scope

### In Scope

- Saving, viewing, updating, and deleting a schema baseline per request.
- Schema inference for JSON response bodies, including nested objects and arrays.
- Detection of added, removed, and type-changed fields.
- Alert indicator and change details in the response pane.
- Ignore list per request (add from alert, manage in settings, remove).
- Warning dialog before every export option of the ShareCollection dialog (ZIP, OpenCollection YAML, Postman).
- Storage of baselines and ignore rules in a dedicated collection folder, kept in sync on rename, move, and delete.

### Out of Scope

- Schema baselines for non-JSON responses (XML, HTML, plain text, binary), and for response headers or status codes.
- Validation of values, formats, or ranges (e.g. regex, enum values, min/max).
- Import or generation of baselines from OpenAPI or JSON Schema definitions, and export of baselines to those formats.
- Consumer-driven contract testing, contract brokers, or provider verification (Pact-like workflows).
- Failing CLI runs (`bru run`) on schema mismatch (candidate for a later phase).
- Environment-specific baselines (candidate for a later phase).
- Collection-level or global ignore rules shared across requests.
- Wildcard patterns in ignore rules (e.g. `data.*.updatedAt`).
- Persisting comparison results across app restarts.
- Folder export and a separate "share" action (they do not exist in Bruno today).
- Reuse of the Response Comparison (Diff Mode) engine (not on `main`).

---

## User Interface Considerations

### Entry Point
- Response pane of a request: "Save as schema baseline" action (e.g. in the response toolbar or overflow menu).
- Response pane: schema status indicator (matches / changes detected / not available) that opens the details view.
- Request settings: "Schema" section to view the baseline, manage ignored paths, update or delete the baseline.
- ShareCollection dialog (ZIP, OpenCollection YAML, Postman export): pre-export warning dialog.

### UI Changes

- New actions: "Save as schema baseline", "Update baseline", "Delete baseline", "Ignore this path", "Remove from ignore list".
- New controls: schema status badge in the response pane; change type labels (Added, Removed, Type changed) with distinct, accessible styling (not color alone).
- New pages or dialogs: schema changes details panel; baseline viewer; confirmation dialogs for update and delete; pre-export warning dialog.
- Modified existing components: ResponsePane toolbar (status badge and "Save as schema baseline"), RequestPane Settings (new Schema section), ShareCollection export handlers; optionally CollectionItemRow in the sidebar shows a small indicator on requests with open mismatches (Phase 3).

### Validation

- Input validation requirements: the "Save as schema baseline" action is enabled only when the current response has a parseable JSON body.
- Selection rules: ignore rules are defined on paths in the same notation shown in the alert (e.g. `data.items[].id`); a manually entered path must be syntactically valid.
- Business validation rules: confirmation is required before replacing or deleting an existing baseline, and before saving a baseline from a non-2xx response.

### Error Handling

- Expected validation messages:
  - "Schema baseline can only be saved for JSON responses."
  - "This response could not be parsed as JSON. Schema comparison is not available."
  - "Invalid path format." (manual ignore entry)
- Error scenarios: baseline file missing, unreadable, or corrupted; disk write failure while saving; response too large to analyze within limits.
- Recovery behavior: on a corrupted or unreadable baseline, the system shows an error, skips comparison for that request, and offers to delete and re-save the baseline; on write failure, the previous baseline stays unchanged and the user can retry; for oversized responses, the system skips comparison and informs the user.

---

## Permissions and Security

### Access Requirements
Any user who can open and execute requests in a collection can save, update, and delete baselines and ignore rules for those requests. No additional roles are introduced.

### Authorization Rules
Baselines follow the same access model as the collection files: whoever can modify the collection on disk (or in its repository) can modify its baselines. Shared or team workspaces, if used, apply their existing edit permissions to baseline changes.

### Security Considerations
- Baselines must not contain response values, so tokens, credentials, and personal data from responses are not written to disk or committed to version control.
- Field names themselves can occasionally be sensitive; this is accepted, since field names are already visible in request scripts and documentation.
- Schema inference must treat response content as untrusted input and must not execute any part of it.

---

## Edge Cases

### EC-1 Arrays with mixed or empty items
If an array in the response is empty, the system cannot infer its item structure and shall not report its items as removed. If array items have different structures, the system shall merge them into one item schema (union of fields), and a field present in only some items shall not be reported as removed.

### EC-2 Nullable fields
If a field is `null` in the baseline and a concrete type in the new response (or the reverse), the system reports a type change. The user can resolve it by updating the baseline or ignoring the path. (Whether to treat `null` as compatible with any type is listed as an open question.)

### EC-3 Root type change
If the root of the response changes type (e.g. object to array, or JSON to non-JSON), the system reports a single root-level change instead of listing every nested path as removed.

### EC-4 Request without baseline
Requests without a baseline are never compared, show no schema status (or a neutral "no baseline" state), and are not listed in pre-export warnings.

### EC-5 Request edited after baseline saved
If the request URL, method, or body changes after the baseline was saved, the comparison still runs against the existing baseline; mismatches indicate that the user may need to update it.

### EC-6 Very large or deeply nested responses
If a response exceeds the defined size or depth limits, the system skips comparison and informs the user, rather than freezing the UI. The limit should be aligned with the existing 10 MB large-response threshold.

### EC-7 Request renamed, moved, or deleted
The baseline file follows the request: it is renamed or moved with it, and deleted when the request is deleted. A baseline file without a matching request is ignored and does not break collection loading.

### EC-8 App restart before export
After an app restart no comparison results exist yet. The pre-export check does not list requests that have not been executed in the current session.

---

## Non-Functional Requirements

### Performance
- Schema inference and comparison for a typical response (up to 1 MB) shall complete without user-noticeable delay (target: under 100 ms) and shall not block response rendering.
- For larger responses, comparison shall run asynchronously, with a configurable size limit above which comparison is skipped.

### Reliability
- A failure in schema inference or comparison shall never prevent a request from executing or its response from being displayed.
- Baseline saves shall be atomic: an interrupted save shall leave the previous baseline intact.

### Auditability
- Baselines and ignore rules are stored in plain, diff-friendly files, so their history is traceable through the collection's version control.
- Each baseline shall record when it was created or last updated.

### Scalability
- The feature shall support collections with hundreds of requests that have baselines without slowing down collection loading.
- The pre-export check shall use already stored comparison results and shall not re-execute requests.

---

## Technical Considerations

### Repository
- Target repository: https://assets.engine.capgemini.com/engine_ipiontke/bruno

### Impacted Components
- UI (`packages/bruno-app`): `components/ResponsePane` (+ `ResponsePaneActions`), `components/RequestPane/Settings`, `components/ShareCollection`, optionally `Sidebar/.../CollectionItemRow`.
- State: Redux collections slice (`slices/collections/index.js`, `actions.js`): comparison runs in the renderer after `responseReceived` for requests with a baseline; the result is stored on the item.
- Logic: new pure schema inference, comparison, and ignore-rule module (in `bruno-app` utils or `bruno-common`) with unit tests.
- Backend (`packages/bruno-electron`): new IPC handlers to read, write (atomically), and delete baseline files in `ipc/collection.js`; filter for baseline files in `app/collection-watcher.js`.
- Not modified: request execution (`ipc/network/index.js`), `bruno-lang` grammar, `bruno-filestore` formats.
- Database: none (file-system storage with the collection).

### Dependencies
- Existing services: `sendRequest` → IPC `send-http-request` → `responseReceived`; `getContentType` / `formatResponse` for JSON detection; the `renderer:save-request` IPC write pattern; collection watcher events.
- External systems: none. No new libraries required.
- Related features: none required. Response Comparison (Diff Mode) is not on `main`, and the OpenAPI text diff is line-based, so a dedicated structural comparator is built.

### Risks
- Technical risks: noisy alerts from dynamic or polymorphic responses; performance issues on large payloads in the renderer; merge conflicts in baseline files when several team members update them; baseline files picked up by the collection watcher, bruno-cli, or exporters as unknown files if not filtered.
- Business risks: users may treat the feature as full contract testing and over-rely on it; low adoption if alerts are noisy.
- Operational risks: stale baselines that nobody updates, leading to users ignoring alerts.

### Assumptions
- Responses relevant to this feature are JSON.
- Collections are stored on the file system and are typically kept under version control.
- Users accept saving baselines manually; no automatic baseline creation on first run.
- The comparison result of the latest execution is kept in memory for the current session; the pre-export check uses it and does not run requests.
- Postman and YAML exporters ignore unknown files in the collection folder (to be verified during implementation).

---

## Acceptance Criteria

### AC-1 Save baseline

Given a request has been executed and returned a valid JSON response

When the user selects "Save as schema baseline"

Then the response schema (paths and types, without values) is stored as the request's baseline and a confirmation is shown

### AC-2 Detect added, removed, and type-changed fields

Given a request has a saved baseline

When the request is executed and the response contains a new field, misses a baseline field, and has a field whose type changed

Then the response pane shows a schema change alert listing each of these fields by path under "Added", "Removed", and "Type changed", with baseline and current types for type changes

### AC-3 Response matches baseline

Given a request has a saved baseline

When the request is executed and the response structure is identical to the baseline (values may differ)

Then no alert is shown and the schema status shows that the response matches the baseline

### AC-4 Ignore a path

Given a schema change alert lists a change at path `meta.generatedAt`

When the user selects "Ignore this path" for that entry

Then the path is added to the request's ignore list, the entry disappears from the alert, and future executions do not report changes at that path or its nested paths

### AC-5 Update baseline

Given a request has a schema change alert

When the user selects "Update baseline" and confirms

Then the baseline is replaced with the current response schema and the alert is cleared

### AC-6 Warn before export

Given a collection contains at least one request whose latest execution in the current session has an unresolved schema mismatch

When the user starts any export (ZIP, OpenCollection YAML, or Postman) in the ShareCollection dialog

Then a warning dialog lists the affected requests and lets the user cancel, review a request, or continue

### AC-7 No warning without mismatches

Given no request in the collection has an unresolved schema mismatch

When the user exports the collection

Then the export proceeds without a schema warning

### AC-8 Non-JSON response

Given a request has a saved baseline

When the request is executed and the response is not valid JSON

Then no schema alert is raised and an informational message states that schema comparison is not available for this response

### AC-9 Baseline follows the request

Given a request has a saved baseline

When the user renames, moves, or deletes the request in Bruno

Then its baseline file is renamed, moved, or deleted accordingly, and the baseline still applies to the renamed or moved request

---

## Open Questions

### Decisions (MR !6, Explore pass 1)
- **Baseline storage:** dedicated collection folder (e.g. `.schemas/`) mirroring request paths; baselines follow rename, move, and delete of requests.
- **Export warning flows:** all ShareCollection export options (ZIP, OpenCollection YAML, Postman). No folder export or separate share action exists.
- **Arrays and null:** union of all item structures; a change between a type and `null` is a type change; empty arrays do not report their items as removed.
- **Comparison result persistence:** in memory only for the first release; after a restart only requests executed in the current session are checked.
- **Ignore rules:** exact paths only, nested paths included; wildcards are out of scope.
- **Environment-specific baselines:** no, one baseline per request in the first release.
- **Diff Mode reuse:** no, Diff Mode is not on `main`; a dedicated structural comparator is built.
- **CLI (`bru run`):** out of scope for the first release.
- **UI placement:** status badge and "Save as schema baseline" in the ResponsePane toolbar; sidebar indicator is optional (Phase 3).

### Question 1 (Technical)
What size and depth limits apply to comparison, and are they a constant (aligned with the 10 MB large-response threshold) or a user preference?

### Question 2 (Technical)
Do the Postman and YAML exporters, and bruno-cli, safely ignore the `.schemas/` folder, and should the ZIP export include it?

### Question 3 (Business)
Should persisting comparison results across restarts be planned as a follow-up?

---

## Definition of Done

- Functional requirements implemented
- Acceptance criteria satisfied
- Unit tests added or updated (schema inference, comparison, ignore rules, storage)
- Integration tests added or updated (save baseline, alert on change, ignore path, pre-export warning)
- Documentation updated (user guide for schema baselines and ignore rules)
- Code review completed
- QA validation completed
