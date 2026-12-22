Issue: https://github.com/IvanPiontkevich/bruno/issues/1
Docs repository: https://github.com/IvanPiontkevich/bruno

# Business Feature Definition

## AI Context

### Business Intent
Help users quickly find out what changed between two executions of an API request. Today they compare request parameters and response bodies by hand, which is slow and error-prone. A built-in diff view makes debugging, regression checks and API behaviour analysis faster and more reliable.

### Primary User
- API developers and backend engineers debugging endpoints
- QA engineers checking API behaviour across environments, builds or data sets
- Technical support / integration engineers looking into customer-reported discrepancies

### User Goal
Pick any two executions from History and see right away what differs in the request (method, URL, query params, headers, body) and in the response (status, headers, body, timing), without copying data into outside diff tools.

### Repository
https://github.com/IvanPiontkevich/bruno

### Success Metrics
- ≥ 30% of active users who open History use Compare Runs at least once within 60 days of release
- Median time from opening History to finding a difference between two runs drops by ≥ 50% (measured in usability testing)
- Fewer support requests or feedback items asking for "compare responses" functionality
- Diff view renders in < 1 s for response bodies up to 1 MB (p95)

### Constraints
- **Technical:** must reuse the existing History storage and data model. The diff runs on the client side. Large payloads (> 5 MB) must not freeze the UI.
- **Business:** shipped as an extension of the existing History feature, not as a separate module. No new paid-tier gating unless decided otherwise.
- **Regulatory:** sensitive data (auth headers, tokens, cookies, secrets from environment variables) must stay masked in the diff, the same way it is masked in History today. No history data leaves the user's machine.

### Known Unknowns
- Whether runs from **different requests** can be compared (cross-request comparison) or only runs of the same request
- Whether binary responses (images, files, protobuf) are compared or only shown as "binary content differs"
- Whether users need to export or share a diff result
- How long History keeps data, and whether that limits which runs can be compared

---

# Feature: Response Comparison (Diff Mode)

## Summary

### Feature Description
Extend the existing History functionality with a **Compare Runs** action. Users can select any two executions from History and open a visual side-by-side (or inline) diff of request parameters and response bodies. Additions, deletions and changes are highlighted.

### Business Problem
History currently lets users view only one execution at a time. To understand why a response changed (a new field, a different status code, a changed header, a regression after a deployment), users have to:
- open each execution separately,
- copy request/response data into an external diff tool or text editor,
- compare by eye, which is slow and easy to get wrong for large JSON payloads.

### Business Value
- Faster debugging and root-cause analysis of API behaviour changes
- Lightweight regression checks between environments (dev / staging / prod) or builds
- Less context switching to external tools, so users stay in the product
- Stronger position against competing API clients that offer response comparison

### Success Criteria
- Users can select exactly two history entries and open the diff in ≤ 2 clicks
- All differences in request and response sections are highlighted correctly
- JSON responses are compared structurally (key order does not cause false differences)
- No regression in existing History behaviour (viewing, re-running, deleting entries)

---

## Current State

### Existing Behavior
- **Current functionality:** History lists past executions with timestamp, method, URL, status code and duration. Selecting an entry shows its request and response details.
- **Current workflow:** to compare two runs, the user opens run A, copies the data, opens run B, copies the data, and pastes both into an external diff tool.
- **Current limitations:** only one entry can be viewed at a time. There is no multi-select, no comparison and no change highlighting.

### Pain Points
- **User pain point 1:** spotting small changes (one field value, a nested property, a header) in large JSON responses by eye is slow and unreliable.
- **User pain point 2:** constant switching between the API client and external diff tools breaks focus and risks leaking sensitive data into third-party tools.
- **Business pain point 1:** users fall back to competing tools or scripts for comparison, which lowers engagement with and perceived value of the product.

---

## Proposed Solution

### Proposed Behavior
- History gets a **selection mode** (checkboxes or Ctrl/Cmd+click) for choosing two entries.
- When exactly two entries are selected, a **Compare Runs** action becomes available (toolbar button and context menu).
- A **Diff view** opens with two main sections:
  - **Request diff:** method, URL, query parameters, headers, body
  - **Response diff:** status code, headers, body, response time and size (shown as metadata delta)
- The body diff supports:
  - **Structural JSON diff** (key-order independent, with optional "ignore whitespace / formatting")
  - **Text diff** for XML, HTML, plain text
  - **Side-by-side** and **Inline** display modes
- Changes are colour-coded: added (green), removed (red), modified (yellow/amber).
- Users can **navigate between differences** (Next / Previous change) and switch to **"Show only changes"**.
- Runs are labelled **A (older)** and **B (newer)** by default. Users can **swap** them.

### User Impact
- Users no longer need external tools to compare executions.
- Debugging and regression checks happen in one place, with sensitive values masked.
- Users who don't select multiple entries see no change to the current History behaviour.

---

## Functional Requirements

### FR-1 — Multi-selection in History
The History list must let the user select up to two entries via checkboxes or Ctrl/Cmd+click. The selected state must be clearly visible.

### FR-2 — Compare Runs action
When exactly two entries are selected, a **Compare Runs** action must be enabled in the History toolbar and in the context menu. In all other cases it is disabled, with a tooltip explaining why ("Select exactly two runs to compare").

### FR-3 — Request diff
The Diff view must show differences between the two runs for: HTTP method, full URL, query parameters (compared as key/value pairs), request headers (compared as key/value pairs, header names case-insensitive) and request body.

### FR-4 — Response diff
The Diff view must show differences for: status code, response headers, response body, and metadata (response time, response size) shown as values with a delta (e.g. `+120 ms`, `-2.3 KB`).

### FR-5 — Content-aware body comparison
- JSON bodies: structural comparison, key order ignored, path of each change shown (e.g. `$.data.items[2].price`).
- XML/HTML/text: line-based text diff.
- Binary or unsupported content: show "Binary content — identical / differs" with size and hash, no content diff.

### FR-6 — Display modes and navigation
The user can switch between **Side-by-side** and **Inline** modes, toggle **Show only changes**, toggle **Ignore whitespace**, and jump between changes with **Next / Previous** controls (including keyboard shortcuts).

### FR-7 — Swap and summary
The user can swap A and B. A summary header shows the total number of changes per section (e.g. "Request: 2 changes, Response: 5 changes") or "No differences found".

### FR-8 — Sensitive data masking
Values masked in History (Authorization, cookies, API keys, secret environment variables) must stay masked in the Diff view. A masked value is marked as "changed" if the underlying values differ, without revealing them.

---

## User Flow

### Main Flow
1. User opens **History**.
2. User selects two executions (checkboxes or Ctrl/Cmd+click).
3. System enables the **Compare Runs** action.
4. User clicks **Compare Runs**.
5. System checks that both entries still exist and contain request/response data.
6. System computes the diff (structural for JSON, text-based otherwise).
7. System opens the **Diff view** with the summary, request diff and response diff, and scrolls to the first change.
8. User navigates through the changes, switches display modes or swaps A/B as needed.
9. User closes the Diff view and returns to History with the selection preserved.

### Alternative Flows

#### AF-1 — Identical runs
At step 7 the system detects no differences. The Diff view opens with a clear "No differences found" message and still lets the user inspect both runs.

#### AF-2 — Wrong number of selections
User selects one entry or tries to select a third. **Compare Runs** stays disabled with an explanatory tooltip. Selecting a third entry replaces the oldest selection, or is blocked (see Open Questions).

#### AF-3 — Run without response
One of the selected runs failed before a response arrived (network error, timeout, cancelled). The request diff is shown normally. The response section shows the error details for that run against the response of the other run.

#### AF-4 — Compare from context menu
User right-clicks an entry → **Compare with…** → picks a second entry from a filtered list. The Diff view opens directly.

---

## Business Rules

### BR-1
Exactly two executions can be compared at a time.

### BR-2
By default, run **A** is the older execution and run **B** is the newer one. The user can swap them manually.

### BR-3
JSON objects are compared regardless of key order. Array element order **is** significant by default.

### BR-4
Header names are compared case-insensitively. Header values are compared case-sensitively.

### BR-5
Sensitive values masked in History are never shown unmasked in the Diff view.

### BR-6
The Diff view is read-only. It does not change, delete or re-run history entries.

---

## Scope

### In Scope
- Multi-selection of history entries
- **Compare Runs** action (toolbar + context menu)
- Diff view with request and response sections
- Structural JSON diff; text diff for XML/HTML/plain text
- Side-by-side and inline modes, "show only changes", "ignore whitespace", change navigation, A/B swap
- Masking of sensitive values in the diff
- Handling of failed / empty / binary responses

### Out of Scope
- Comparing more than two runs at once
- Comparing a history run with a saved example or an ad-hoc pasted payload
- Exporting / sharing diff results (file, link, report)
- Configurable ignore rules (e.g. ignore timestamps, IDs, specific JSON paths)
- Visual (image) diff of binary responses
- Automated regression assertions based on diffs

---

## User Interface Considerations

### Entry Point
- History panel toolbar: **Compare Runs** button (enabled when two runs are selected)
- Context menu on a history entry: **Compare with…** / **Compare selected**
- Keyboard shortcut (e.g. `Ctrl/Cmd + D` when two runs are selected) — to be confirmed

### UI Changes
- **New actions:** Compare Runs, Compare with…, Swap A/B, Next/Previous change
- **New controls:** selection checkboxes in History, display mode toggle (Side-by-side / Inline), Show only changes, Ignore whitespace
- **New pages or dialogs:** Diff view (new tab or dedicated panel) with summary header and collapsible Request / Response sections
- **Modified existing components:** History list (multi-select state, selection counter)

### Validation
- **Input validation:** exactly two entries must be selected
- **Selection rules:** both entries must still exist in History; deleted entries are removed from the selection
- **Business validation:** if response data is missing, the request diff is still allowed

### Error Handling
- **Expected messages:**
  - "Select exactly two runs to compare"
  - "One of the selected runs is no longer available"
  - "No differences found"
  - "Response too large to compare in full. Showing first N KB" (if a size limit applies)
- **Error scenarios:** entry deleted during comparison, corrupted history data, diff computation timeout
- **Recovery behaviour:** show the error inline in the Diff view, let the user go back to History with the selection preserved, and offer to fall back to a plain text diff if the structural diff fails

---

## Permissions and Security

### Access Requirements
Any user with access to History can use Compare Runs. No additional role is needed.

### Authorization Rules
Users can compare only the history entries they can already see. In shared or team workspaces, the existing History visibility rules apply without change.

### Security Considerations
- Sensitive values (Authorization headers, cookies, tokens, secret variables) stay masked
- The diff is computed locally. No history data is sent to external services
- Diff results are not persisted unless an explicit export feature is added later

---

## Edge Cases

### EC-1 — Very large response bodies
Bodies > 5 MB: the diff is computed asynchronously with a progress indicator. Above a configurable limit, only a truncated diff is shown, with a warning. The UI must stay responsive.

### EC-2 — Different content types
Run A returns JSON and run B returns HTML (e.g. an error page). The system falls back to a text diff and highlights the Content-Type change in the header diff.

### EC-3 — Runs of different requests
Selected runs belong to different requests or endpoints. Behaviour depends on the open decision: either allow it with a warning ("Runs belong to different requests") or block it.

### EC-4 — Invalid JSON
A body declared as JSON cannot be parsed. The system falls back to a text diff for that body and shows a non-blocking notice.

### EC-5 — Deleted entry
A history entry is deleted (or the history is cleared) while the Diff view is open. The current view stays usable, and a notice says the source entry no longer exists.

### EC-6 — Same run selected twice
Not possible through selection. If triggered programmatically, show "No differences found".

---

## Non-Functional Requirements

### Performance
- Diff for bodies ≤ 1 MB renders in < 1 s (p95)
- Diff for bodies up to 5 MB renders in < 3 s without blocking the UI (worker / async computation)
- Scrolling and change navigation stay smooth (≥ 50 FPS) for diffs up to 10 000 lines

### Reliability
- If the diff fails, it must not crash the application or corrupt History data
- Structural diff errors fall back to text diff automatically

### Auditability
- Product analytics events: `history_compare_opened`, `history_compare_mode_changed`, `history_compare_no_diff` (no payload content logged)
- Errors in diff computation are logged with size and content type only, never with body content

### Scalability
- Works with History sizes of 1 000+ entries without slowing down selection
- The diff algorithm scales roughly linearly with payload size for typical JSON structures

---

## Technical Considerations

### Impacted Components
- **UI:** History list (multi-select), new Diff view component, toolbar / context menu actions
- **Backend / app core:** diff engine (JSON structural + text), sensitive value masking service
- **Database / storage:** read-only access to existing history storage. No schema changes expected
- **APIs:** internal API to fetch two history entries by ID
- **Integrations:** none expected

### Dependencies
- Existing History feature and its data model
- Existing secret / variable masking logic
- Code editor / viewer component (for syntax highlighting in diff)
- Diff library (e.g. `jsondiffpatch`, `diff`, or the built-in diff of the editor component) — subject to license review

### Risks
- **Technical:** performance degradation on very large payloads; incorrect structural diff for complex nested arrays
- **Business:** users may expect advanced features (ignore rules, export) right away, which pushes up scope
- **Operational:** a masking regression could expose secrets in the diff, so it needs dedicated tests

### Assumptions
- History already stores full request and response data (headers, body, metadata) for each execution
- Payloads are stored as they were received and can be re-parsed for comparison
- The existing editor component supports a diff mode or can be extended with one

---

## Acceptance Criteria

### AC-1 — Enable Compare Runs
Given the user is in History with at least two executions

When the user selects exactly two executions

Then the **Compare Runs** action is enabled, and it is disabled when fewer or more than two are selected

### AC-2 — Show request and response differences
Given two executions of the same request with a different query parameter and a different JSON field value in the response

When the user clicks **Compare Runs**

Then the Diff view highlights the changed query parameter in the Request section and the changed JSON field (with its path) in the Response section, and the summary shows the correct number of changes

### AC-3 — JSON key order ignored
Given two executions whose JSON responses contain the same data with a different key order

When the user compares them

Then the Diff view shows "No differences found" for the response body

### AC-4 — Sensitive data masked
Given two executions with different Authorization header values

When the user compares them

Then the Authorization header is marked as changed, and both values stay masked

### AC-5 — Failed run
Given one execution that failed with a timeout and one successful execution

When the user compares them

Then the request diff is shown, and the response section shows the error details of the failed run next to the response of the successful run

### AC-6 — Large payload responsiveness
Given two executions with response bodies of about 5 MB

When the user compares them

Then a progress indicator is shown, the UI stays responsive, and the diff is rendered within 3 seconds

---

## Open Questions

### Question 1 — Business
Should users be able to compare runs from **different requests or endpoints**, or only runs of the same request?

### Question 2 — Business
Is export or sharing of diff results (e.g. a Markdown/HTML report) needed in the first release or a later one?

### Question 3 — Technical
What is the maximum payload size for a full diff, and what truncation strategy applies above it?

### Question 4 — Technical
Which diff library should be used, and does it meet licensing and performance requirements?

### Question 5 — UX
Should the Diff view open in a new tab, a modal, or a dedicated side panel? What happens when the user selects a third run (replace the oldest or block)?

### Question 6 — UX
Is array element order significant by default, or should there be an "ignore array order" toggle?

---

## Definition of Done

- Functional requirements FR-1 … FR-8 implemented
- Acceptance criteria AC-1 … AC-6 satisfied
- Unit tests added for the diff engine (JSON structural, text, binary, masking)
- Integration / UI tests added for selection, Compare Runs action and Diff view
- Performance verified against NFR thresholds on sample payloads (1 MB, 5 MB)
- No regressions in existing History functionality
- User documentation and changelog updated
- Code review completed
- QA validation completed
