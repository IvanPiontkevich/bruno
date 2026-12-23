## Why
Users of the request History cannot compare two executions of a request. To find what changed (a query parameter, a JSON field, a status code, a header), they open each run, copy the data into an external diff tool and compare by eye. This is slow, error-prone for large JSON, and sends sensitive data to third-party tools.

## What Changes
- The History list (the per-request Timeline) gets a selection mode: checkboxes or Ctrl/Cmd+click choose entries, and the selected state is visible (S1/AC-1, FR-1).
- A **Compare Runs** action is enabled only when exactly two HTTP entries are selected, in the Timeline toolbar and in the row context menu. Otherwise it is disabled with the tooltip "Select exactly two runs to compare" (S1/AC-1, FR-2).
- A **Compare with...** entry in the row context menu opens a list of other runs of the same request and opens the diff directly (BA AF-4).
- A third selection is blocked with a notice; the comparison is limited to two runs of the same request (BA BR-1, EC-3, reviewer answers to exploration Questions 1 and 3).
- A Diff view opens as a modal with a summary header ("Request: N changes, Response: M changes" or "No differences found") and collapsible Request and Response sections (S1/AC-2, FR-7).
- Request section: method, full URL, query parameters as an ordered list of key/value pairs (a repeated key is compared occurrence by occurrence), headers as key/value pairs with case-insensitive names and case-sensitive values, and request body, compared structurally when it is JSON (FR-3, BR-4). A changed query parameter is counted once, in the query parameters, and not again in the URL.
- Response section: status code, response headers, response body, and metadata (time and size) shown as values with a delta such as `+120 ms` and `-2.3 KB` (FR-4).
- Body comparison: JSON of up to 5 MB is compared structurally with object key order ignored and array order significant; each change is reported with its path such as `$.data.items[2].price` (S1/AC-2, S1/AC-3, FR-5, BR-3). XML, HTML and plain text use a line-based diff from the already bundled `diff` library. A JSON body in one run and HTML in the other is shown as a text diff with the Content-Type change highlighted (EC-2). Binary or unsupported content shows "identical" or "differs" with size and hash only (FR-5).
- Display controls: side-by-side and inline modes, "Show only changes", "Ignore whitespace", and Next and Previous change navigation with keyboard shortcuts. Runs are labelled A (older) and B (newer) by default, and an A/B swap exchanges them (FR-6, FR-7, BR-2). No keyboard shortcut opens the Diff view or runs Compare Runs in this release; the Ctrl/Cmd+D shortcut of the BA task is not built.
- Sensitive values are masked before any value is rendered. Change status is computed on the raw values of both runs; masking applies only to the displayed values, so a masked value that differs is shown as changed without revealing either value (S1/AC-4, FR-8, BR-5). Name rules cover Authorization, Cookie, Set-Cookie, API keys, sensitive query parameters and sensitive body keys such as `access_token`, `client_secret` and `password` in JSON, form (urlencoded and multipart) and text-diff bodies; they are moved from the AI context code into the shared package `@usebruno/common` so both use one set. Value-based masking hides the current values of enabled secret environment variables, collection and global, wherever they occur; an empty value or a value under 4 characters is not value-masked. The History display itself is not changed by this, so header masking in History is a separate decision (see Clarifications).
- A failed run (timeout, network error, cancelled) shows its request diff normally, and its error details are shown next to the other run's response (S1/AC-5, AF-3).
- Large bodies: a full diff up to 5 MB is computed off the main thread with a progress indicator. Above 5 MB only a truncated line-based text diff is shown, with a warning, whatever the content type, because a truncated JSON body cannot be parsed (S1/AC-6, EC-1, reviewer answer to exploration Question 2).
- The Diff view is read-only and computes everything locally; no history data is sent anywhere and no diff result is stored (BR-6, Security).
- Error handling: a deleted entry shows "One of the selected runs is no longer available"; invalid JSON falls back to a text diff with a notice; a structural diff failure falls back to a text diff; no error log contains body content (EC-4, EC-5, NFR Auditability).

## Capabilities
### New Capabilities
- `request-history-compare`: selection of two HTTP runs in the request History, the Compare Runs action, the Diff view (summary, request and response sections, navigation, display modes), the diff engine (structural JSON, text, binary), and the masking of sensitive values in the diff.

### Modified Capabilities
None. No main spec exists yet in this project, so the request History is read and extended in code, not specified in openspec/specs/.

## Impact
- **bruno-app** (`packages/bruno-app`): the Timeline list and its row menu (`src/components/ResponsePane/Timeline/`) gain selection and the Compare Runs action; a new Diff view folder for the modal; a diff utility module with the adapter that turns the history request's object headers into ordered raw pairs, the status computation and the display masking; the collections slice (`src/providers/ReduxStore/slices/collections/index.js`) is read, not changed in its data shape. The licence line for `diff` is recorded in a new file `packages/bruno-app/README.md`, created by task 2.4 (the file does not exist yet). History data stays as it is, and no run key is added to the stored entries.
- **bruno-common** (`packages/bruno-common`): new masking module holding the name rules, the body key rules and the value-based masking helper, with its unit tests.
- **bruno-electron** (`packages/bruno-electron/src/ipc/ai/context.js`): imports the moved masking rules from `@usebruno/common` instead of its own copy. Its behaviour must not change (`context.spec.js` must pass).
- **Dependencies**: none new. `diff` 5.2.2 and the existing CodeMirror-based body viewer are reused; the licence check of `diff` is task 2.4.
- **APIs and data**: no IPC change, no request engine change, no persistence change. History stays in memory for the session.
- **Documentation**: no docs change in this release. `packages/bruno-docs` is a work-in-progress placeholder for an HTML docs generator, so the exploration's Documentation Impact item for it is not built (task 5.1 is dropped); the main repository readme.md is not changed.
- **Out of scope, stated in the Diff view**: comparing more than two runs, comparing a run with a saved example or pasted payload, export or sharing, ignore rules for timestamps or IDs, "ignore array order", visual diff of binary content, automated assertions based on diffs, a keyboard shortcut for Compare Runs.

## Clarifications
- Q: Can runs of different requests or endpoints be compared? A: No, only runs of the same request; a different-request pair is blocked. Source: reviewer (exploration Question 1, answer A)
- Q: Is export or sharing of diff results needed? A: No, out of scope for this release. Source: BA task (Out of Scope)
- Q: What is the maximum size for a full diff, and what happens above it? A: Full diff up to 5 MB; above it a truncated line-based text diff with a warning. Source: reviewer (exploration Question 2, answer A; truncated text form from the reviewer's update comment)
- Q: Where does the Diff view open, and what happens on a third selection? A: In a modal; a third selection is blocked with a notice. Source: reviewer (exploration Question 3, answer as written: modal, third selection blocked)
- Q: Is array order significant? A: Yes, by default; no "ignore array order" toggle in this release. Source: BA task (BR-3, Out of Scope)
- Q: Which values are masked, given that History does not mask headers today? A: Authorization, Cookie, Set-Cookie, API key and secret variable values in headers and bodies, sensitive JSON body keys such as `access_token`, plus URL and query parameters. Source: reviewer (exploration Question 4, answer A). Code: packages/bruno-app/src/components/ResponsePane/Timeline/TimelineItem/Common/Headers/index.js renders headers unmasked, so the masking is added by this change, which contradicts the premise of S1/AC-4 that masking already exists in History. Source: code
- Q: Which diff library? A: `diff` 5.2.2, already a dependency of bruno-app; licence check is task 2.4, recorded in packages/bruno-app/README.md. Source: BA task (Q4 settled by the exploration)
- Q: Are display controls, run labels and the A/B swap required? A: Yes, as BA FR-6, FR-7 and BR-2; they are not acceptance criteria, so their requirement and scenarios carry no AC ref and tasks 4.1 and 4.4 name them as BA references. Source: BA task (validation finding A3)
- Q: Is the Ctrl/Cmd+D shortcut of the BA task in this release? A: No. No Ctrl/Cmd+D shortcut in this release; Next and Previous keep their own shortcuts. Source: reviewer (update comment, item 9)
- Q: Are body keys and empty or short secret values masked? A: Sensitive JSON body keys such as `access_token` are masked by value at their path; an empty value or a secret under 4 characters is never value-masked, because it would hide ordinary text. Source: reviewer (rule asked for); the threshold of 4 is a design default, to be confirmed (design.md Open Questions).
- Q: Which documentation is changed? A: None in this release: packages/bruno-docs is a work-in-progress placeholder for an HTML docs generator. Source: reviewer (update comment, item 7)
- Q: Are body keys masked when a body is not a JSON tree (form bodies, text diffs of JSON)? A: Yes: form bodies (urlencoded, multipart) are masked by field name, and text-diff lines of JSON (above 5 MB, invalid JSON, EC-2) by `"key": "value"` and `key=value` patterns. Source: reviewer (round 3 request, AC-4)
- Q: Are JSON request bodies compared structurally? A: Yes, as JSON response bodies are (FR-3). Source: reviewer (round 3 request)
- Q: How is a changed query parameter counted? A: Once, in the query parameters; the URL row compares the URL without its query string. Source: reviewer (round 3 request)
- Q: Where is the licence line of `diff` recorded? A: In a new file packages/bruno-app/README.md, created by task 2.4 (no README exists there). Source: reviewer (round 3 request, validation finding A1)

## Traceability
- S1/AC-1: request-history-compare / Requirement: selection and Compare Runs enablement; tasks 2.1, 3.1, 3.2, 3.3, 3.4, 4.6
- S1/AC-2: request-history-compare / Requirement: request and response differences in the Diff view; tasks 2.2, 2.3, 2.4, 2.5, 4.1, 4.2, 4.3, 4.6
- S1/AC-3: request-history-compare / Requirement: JSON structural comparison; tasks 2.2, 2.3, 4.4
- S1/AC-4: request-history-compare / Requirements: sensitive values masked in the diff, secret values and body keys masked in the diff; tasks 1.1, 1.2, 1.3, 1.4, 1.5, 2.5, 2.6, 4.2, 4.4
- S1/AC-5: request-history-compare / Requirement: failed and empty runs in the diff; tasks 2.7, 4.3, 4.5
- S1/AC-6: request-history-compare / Requirement: large payloads in the diff; tasks 2.8, 2.9, 4.5

## Test Scope
In this flow:
- bruno-common: unit tests of the masking module (name rules for headers, body keys, query parameters and URL values; value-based masking of secret values, including the empty and under-4-character rule).
- bruno-electron: `packages/bruno-electron/src/ipc/ai/context.spec.js` keeps passing after the move of the rules.
- bruno-app unit tests: the diff engine (structural JSON with key order ignored, text, binary identical/differs, EC-2, failed-run handling, truncation above 5 MB), the selection rules (exactly two; third blocked), the Compare Runs enablement, the run key (requestUid with `type === 'request'`, scripted entries excluded, fallback key for an entry without uid), the request adapter (object headers to ordered pairs, repeated query keys, case-insensitive header names per BR-4), the masking of display strings (name rules, body keys in JSON, form and text-diff bodies, secret values from collection and global environments).
- bruno-app component and integration tests (jest with jsdom): the Timeline list with selection, the Request section with different Authorization values shown as changed and masked, and the Diff view rendering from two timeline entries.
- Existing bruno-app specs that must keep passing: `src/utils/timeline/index.spec.js`, `src/components/ResponsePane/RunnerTimeline/index.spec.js`, the Timeline specs under `src/components/ResponsePane/Timeline/`, and `src/providers/ReduxStore/slices/collections/timeline-routing.spec.js`.
- Runner names: `npm test --workspace=packages/bruno-app`, `npm test --workspace=packages/bruno-common`, `npm test --workspace=packages/bruno-electron`.

Left to the test flow:
- S1/AC-6: performance - the 5 MB render within 3 seconds, the progress indicator, and UI responsiveness in a real browser (unit and jsdom tests cannot measure rendering time).
- S1/AC-6 (task 2.8): the diff worker loads in a packaged build under the current Content Security Policy - a build-and-run check in the packaged application; unit tests cover only the wrapped function.
- NFR: 1 MB render below 1 s (p95), 50 FPS scrolling of 10 000 lines - performance.
- NFR: the Timeline stays responsive with 1 000+ history entries while selecting runs - performance (timing needs a running application).
- S1/AC-1 and S1/AC-2 in a real browser: the Compare Runs flow from selection to the Diff view - end-to-end (the unit and integration tests above prove the logic and the rendering).
- Existing end-to-end suites affected by the Timeline changes, to run again: `tests/request/timeline/` (timeline-scoped-request-attribution, timeline-runrequest-network-error, timeline-runrequest-skip, timeline-nested-runrequest, timeline-scripted-requests, timeline-url-update), `tests/response/timeline-headers/timeline-headers.spec.ts`, and `tests/response/response-time.spec.ts`.
