# Test plan analysis: Response Comparison (Diff Mode)

Status: draft

## Story

- Story: response_comparison_diff_mode
- Feature file: Response_Comparison_Diff_Mode
- Title: Response Comparison (Diff Mode)
- Issue: https://github.com/IvanPiontkevich/bruno/issues/1
- Story merge request: https://github.com/IvanPiontkevich/bruno/pull/2
- Story branch: response_comparison_diff_mode
- Target branch: main
- Spec source: /workspace/stories/response_comparison_diff_mode/story.md (its "Archived change" line)

## Spec format

openspec (archived change at openspec/changes/archive/2026-12-23-response-comparison-diff-mode/, spec commit 9262acf323eef84cdb3f8399d1f0de5f411737cd). Spec ID convention from openspec/config.yaml: "S1/AC-n", shared by all scenarios of one acceptance criterion.

## Repositories

| Name | Repository | Role | Interfaces | Layout | Target branch | Story branch | Merge request | Product files |
|---|---|---|---|---|---|---|---|---|
| bruno | IvanPiontkevich/bruno | docs and product (story files excluded from code analysis) | desktop user interface (Electron renderer, web build for E2E); no HTTP API of its own | monorepo (packages/bruno-app, packages/bruno-common, packages/bruno-electron, tests/) | main | response_comparison_diff_mode | https://github.com/IvanPiontkevich/bruno/pull/2 | 63 (58 added, 5 modified) |

## Implemented changes

- bruno: packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/ (added): diff view, request and response sections, body diff, summary, notices, change navigation, comparison hook.
- bruno: packages/bruno-app/src/components/ResponsePane/Timeline/CompareRuns/ (added): Compare Runs toolbar action.
- bruno: packages/bruno-app/src/components/ResponsePane/Timeline/TimelineItem/ (modified; SelectRun and RowMenu added): run checkbox and row menu.
- bruno: packages/bruno-app/src/components/ResponsePane/Timeline/index.js and useCompareSelection.js (modified, added): selection state of the timeline.
- bruno: packages/bruno-app/src/utils/compare/ (added): comparison engine, JSON and body diff, masking, request adapter, worker, selection and run key helpers.
- bruno: packages/bruno-app/README.md (added): licence line for the diff library.
- bruno: packages/bruno-common/src/redaction/ (added) and packages/bruno-common/src/index.ts (modified): masking rules shared with the AI context.
- bruno: packages/bruno-electron/src/ipc/ai/context.js (modified): uses the shared masking rules.

## Architecture

1. The timeline (EL-01) keeps the selected runs in useCompareSelection (EL-02), keyed by runKey (EL-22).
2. The Compare Runs action (EL-06) and the row menu (EL-05) are enabled through selection.js (EL-22) and open CompareDiff (EL-07).
3. CompareDiff runs the comparison in a Web Worker through useCompareResult (EL-14) and diffWorker (EL-20); no result is shown until the worker answers.
4. compareEntries (EL-15) builds raw rows through requestAdapter (EL-19), jsonDiff (EL-16) and bodyDiff (EL-17); display strings are masked by mask.js (EL-18).
5. Masking rules come from @usebruno/common redaction (EL-24), also used by bruno-electron ai/context.js (EL-25).
6. Secret values are read from the collection and global environments through secretsForCompare.js (EL-23), read-only.
7. RequestSection (EL-08) and ResponseSection (EL-09) render rows with BodyDiff (EL-10), Summary (EL-11), Notice (EL-12) and ChangeNavigation (EL-13).
8. No HTTP or IPC change for history data: collection.timeline entries are not changed (proposal.md Impact).
9. Bodies up to 5 MB are compared in the worker; above 5 MB largeBody.js (EL-21) limits the comparison (spec EL-21 scenario).
10. The diff library reused is the one already in packages/bruno-app/package.json (version 5.2.2).

## Knowledge extraction

- None (no discovery file or knowledge-extraction document on the story branch).

## Existing test assets

| Repository | Kind | Tool | Folder | Files | Branch |
|---|---|---|---|---|---|
| bruno | UI | Jest (DOM, jsdom) | packages/bruno-app/src/components/ResponsePane/Timeline | 3 | target |
| bruno | UI | Jest (DOM, jsdom) | packages/bruno-app/src/components/ResponsePane/Timeline | 13 added | story |
| bruno | Unit | Jest (node) | packages/bruno-app/src/utils/compare | 10 added | story |
| bruno | Unit | Jest (node) | packages/bruno-common/src/redaction | 3 added | story |
| bruno | Unit | Jest (node) | packages/bruno-electron/src/ipc/ai | 1 | target |
| bruno | E2E | Playwright (Electron) | tests/request/timeline | 6 | target |
| bruno | E2E | Playwright (Electron) | tests/response/timeline-headers | 1 | target |
| bruno | E2E | Playwright (Electron) | tests/response | 1 | target |

## Testing standards

- Each acceptance criterion has its Spec ID in the test title, as "S1/AC-n <expected result>" (openspec/config.yaml traceability rule).
- UI tests render components with @testing-library/react in jsdom; no test relies on the real worker (the worker is replaced by a fake that answers with the stored result).
- Unit tests call the comparison engine directly with fixtures; no test reads the product's real collection files.
- E2E tests run the Electron app through the Playwright configuration in playwright.config.ts (web server: npm run dev:web).

## Acceptance criteria

| ID | Spec ID | Story or requirement | Priority | Criterion | Requirements | Link source | Testable |
|---|---|---|---|---|---|---|---|
| AC-001 | S1/AC-1 | feature AC-1 Enable Compare Runs | - | Compare Runs is enabled only when exactly two HTTP runs of the same request are selected | REQ-001 | proposal Traceability | yes |
| AC-002 | S1/AC-1 | feature AC-1 Enable Compare Runs | - | Compare Runs is disabled with a tooltip when one or three runs are selected | REQ-001 | proposal Traceability | yes |
| AC-003 | S1/AC-1 | feature AC-1 Enable Compare Runs | - | Runs of different requests cannot be compared | REQ-001 | proposal Traceability | yes |
| AC-004 | S1/AC-1 | feature AC-1 Enable Compare Runs | - | The row menu lists the runs of the same request and opens a diff with the chosen one | REQ-001 | proposal Traceability | yes |
| AC-005 | - | - | - | Display mode and filters can be changed in the diff view | REQ-002 | scenario in requirement | yes |
| AC-006 | S1/AC-2 | feature AC-2 Swap A and B | - | Swapping A and B exchanges the labels and the comparison direction | REQ-002 | proposal Traceability | yes |
| AC-007 | S1/AC-2 | feature AC-2 Show differences | - | A changed request field is highlighted in its row | REQ-003 | proposal Traceability | yes |
| AC-008 | S1/AC-2 | feature AC-2 Show differences | - | Request metadata differences are shown in the request section | REQ-003 | proposal Traceability | yes |
| AC-009 | S1/AC-2 | feature AC-2 Show differences | - | Identical runs show "No differences found" | REQ-003 | proposal Traceability | yes |
| AC-010 | S1/AC-2 | feature AC-2 Show differences | - | A changed query parameter is counted once and shown as changed | REQ-003 | proposal Traceability | yes |
| AC-011 | BR-4 | feature BR-4 Header names | - | Header names are compared case-insensitively | REQ-003 | scenario in requirement | yes |
| AC-012 | - | - | - | A repeated query parameter is compared by its position among the same names | REQ-003 | scenario in requirement | yes |
| AC-013 | S1/AC-3 | feature AC-3 JSON structure | - | Object key order is ignored in the JSON comparison | REQ-004 | proposal Traceability | yes |
| AC-014 | S1/AC-3 | feature AC-3 JSON structure | - | Array order is significant in the JSON comparison | REQ-004 | proposal Traceability | yes |
| AC-015 | S1/AC-3 | feature AC-3 JSON structure | - | A JSON request body is compared structurally and unchanged blocks show "No differences found" | REQ-004 | proposal Traceability | yes |
| AC-016 | S1/AC-3 | feature AC-3 JSON structure | - | Unchanged lines can be hidden with "Show only changes" | REQ-004 | proposal Traceability | yes |
| AC-017 | EC-2 | feature EC-2 JSON against text | - | A JSON body in one run and an HTML body in the other run fall back to a text diff | REQ-004 | scenario in requirement | yes |
| AC-018 | S1/AC-4 | feature AC-4 Masking | - | Two different Authorization values are shown as changed without their raw values in the DOM | REQ-005 | proposal Traceability | yes |
| AC-019 | S1/AC-4 | feature AC-4 Masking | - | A body value of a masked key is shown masked from the diff model | REQ-006 | proposal Traceability | yes |
| AC-020 | S1/AC-4 | feature AC-4 Masking | - | A secret environment value found in a body is masked in the diff | REQ-006 | proposal Traceability | yes |
| AC-021 | S1/AC-4 | feature AC-4 Masking | - | A masked query parameter in the URL is shown without its raw value | REQ-005 | proposal Traceability | yes |
| AC-022 | S1/AC-4 | feature AC-4 Masking | - | A secret value shorter than 4 characters is not value-masked | REQ-006 | proposal Traceability | yes |
| AC-023 | S1/AC-4 | feature AC-4 Masking | - | A secret that changed since the run is not value-masked, and the run is shown unmasked by its key | REQ-006 | proposal Traceability | yes |
| AC-024 | S1/AC-4 | feature AC-4 Masking | - | A secret removed from the environment is not value-masked | REQ-006 | proposal Traceability | yes |
| AC-025 | S1/AC-4 | feature AC-4 Masking | - | Masked values keep their key name in the shown row | REQ-006 | proposal Traceability | yes |
| AC-026 | S1/AC-4 | feature AC-4 Masking | - | The raw Authorization value is not in the DOM of the request section | REQ-006 | proposal Traceability | yes |
| AC-027 | S1/AC-4 | feature AC-4 Masking | - | Masking of body keys uses the shared rules of the AI context | REQ-006 | proposal Traceability | yes |
| AC-028 | S1/AC-5 | feature AC-5 Failed runs | - | A failed run error is listed as changed in the response section | REQ-007 | proposal Traceability | yes |
| AC-029 | S1/AC-5 | feature AC-5 Failed runs | - | A cancelled run can be selected and is shown with its status | REQ-007 | proposal Traceability | yes |
| AC-030 | S1/AC-6 | feature AC-6 Large bodies | - | A progress indicator is shown until the comparison is done | REQ-008 | proposal Traceability | yes |
| AC-031 | S1/AC-6 | feature AC-6 Large bodies | - | A body above 5 MB is truncated and the view says so | REQ-008 | proposal Traceability | yes |
| AC-032 | - | - | - | The diff is read-only: no run, body or environment is changed | REQ-009 | scenario in requirement | yes |
| AC-033 | - | - | - | An invalid JSON body falls back to a text diff without an error | REQ-010 | scenario in requirement | yes |
| AC-034 | - | - | - | A run deleted while the diff is open shows a notice and no crash | REQ-010 | scenario in requirement | yes |

## Requirements

| ID | Spec ID | Kind | Text | Source | Acceptance criteria | Testable |
|---|---|---|---|---|---|---|
| REQ-001 | - | functional | Runs are selected by checkbox or Ctrl/Cmd+click; Compare Runs is enabled only for exactly two runs of the same request; a third selection is blocked with a notice | spec.md | AC-001, AC-002, AC-003, AC-004 | yes |
| REQ-002 | - | functional | The diff view has display controls (mode, show only changes) and A/B labels that can be swapped | spec.md | AC-005, AC-006 | yes |
| REQ-003 | - | functional | Request and response differences are shown per row, with counts and "No differences found" for identical runs | spec.md | AC-007 to AC-012 | yes |
| REQ-004 | - | functional | Bodies are compared structurally when both are JSON (key order ignored, array order significant), otherwise as text | spec.md | AC-013 to AC-017 | yes |
| REQ-005 | - | functional | Sensitive header and query values are shown as changed without their raw values | spec.md | AC-018, AC-021 | yes |
| REQ-006 | - | functional | Secret values and sensitive body keys are masked in the diff; masking follows the threshold and the removal rules | spec.md | AC-019, AC-020, AC-022 to AC-027 | yes |
| REQ-007 | - | functional | Failed and cancelled runs are compared through their status and error | spec.md | AC-028, AC-029 | yes |
| REQ-008 | - | functional | Comparisons run in the background with progress; large bodies are truncated | spec.md | AC-030, AC-031 | yes |
| REQ-009 | - | functional | The diff is local and read-only | spec.md | AC-032 | yes |
| REQ-010 | - | functional | A failed diff step falls back to a simpler view and a removed run is reported | spec.md | AC-033, AC-034 | yes |
| NFR-001 | - | non-functional | A diff of bodies up to 1 MB renders in under 1 s (p95) | feature file Non-Functional Requirements | - | yes |
| NFR-002 | - | non-functional | A diff of bodies up to 5 MB renders in under 3 s without blocking the window | feature file Non-Functional Requirements | - | yes |
| NFR-003 | - | non-functional | Scrolling and change navigation keep at least 50 FPS for up to 10 000 lines | feature file Non-Functional Requirements | - | yes |
| NFR-004 | - | non-functional | A diff failure never crashes the app or changes the history | feature file Non-Functional Requirements | - | yes |
| NFR-005 | - | non-functional | A structural diff error falls back to a text diff automatically and says so | feature file Non-Functional Requirements | - | yes |
| NFR-006 | - | non-functional | Error logs record only the size and the content type, never body content | feature file Non-Functional Requirements | - | yes |
| NFR-007 | - | non-functional | Analytics events are sent for open, selection and swap of the diff | feature file Non-Functional Requirements | - | no |
| NFR-008 | - | non-functional | A history of 1000 or more entries does not slow the timeline | feature file Non-Functional Requirements | - | yes |
| TR-001 | - | technical | The change status is computed on raw values; masking changes only the shown strings | design.md Decisions | AC-018, AC-021 | yes |
| TR-002 | - | technical | A secret shorter than 4 characters after trimming, or empty, is never value-masked | design.md Decisions | AC-022 | yes |
| TR-003 | - | technical | Diffs run in a worker; no result is shown until the worker answers | design.md Decisions | AC-030 | yes |
| TR-004 | - | technical | Redaction rules are shared from @usebruno/common; bruno-electron AI context output is unchanged | design.md Decisions | - | yes |

## Decisions

- Assumed: the spec directory is the archived change openspec/changes/archive/2026-12-23-response-comparison-diff-mode/ (story.md names it as the archived change; there is no specs/NNN folder).
- Assumed: story name and paths come from /workspace/stories/response_comparison_diff_mode/story.md (the task description carries only the "Feature file:" line).
- Assumed: the Ctrl/Cmd+D shortcut is not built (proposal.md clarification: no shortcut opens the diff; the feature file marks it "to be confirmed"). No test checks it.
- Assumed: feature edge case EC-6 (same run selected twice) deselects the run (useCompareSelection.spec.js); the spec has no scenario for it.
- Assumed: feature edge cases EC-1 (5 MB), EC-2 (AC-017), EC-3 (AC-003), EC-4 (AC-033) and EC-5 (AC-034) are covered by the scenarios named in the table.
- Assumed: the secret value-match threshold is 4 characters (design.md Open Questions, default taken).
- Assumed: NFR figures from the feature file are the targets for NFR items; none has a test today.
- Decision: no API tests; the story has no HTTP or IPC interface of its own (proposal.md Impact).
- Decision: NFR-007 is blocked; no analytics code exists in the story branch.

## Spec checks

- None (no quickstart.md; verification.md is an implementation report, not a spec check).

## Out of scope

- Ctrl/Cmd+D shortcut (feature file, to be confirmed).
- Analytics events (no code, see NFR-007).
- Changes to the runner timeline and to the AI context output (regression targets only).
- Diff of request or response bodies beyond 5 MB (truncated, not compared).

## Elements

| ID | Repository | Name | Kind | Change | Source |
|---|---|---|---|---|---|
| EL-01 | bruno | ResponsePane/Timeline/index.js | UI component | modified | packages/bruno-app/src/components/ResponsePane/Timeline/index.js |
| EL-02 | bruno | Timeline/useCompareSelection.js | hook | added | packages/bruno-app/src/components/ResponsePane/Timeline/useCompareSelection.js |
| EL-03 | bruno | Timeline/TimelineItem/index.js | UI component | modified | packages/bruno-app/src/components/ResponsePane/Timeline/TimelineItem/index.js |
| EL-04 | bruno | TimelineItem/SelectRun | UI component | added | packages/bruno-app/src/components/ResponsePane/Timeline/TimelineItem/SelectRun/index.js |
| EL-05 | bruno | TimelineItem/RowMenu | UI component | added | packages/bruno-app/src/components/ResponsePane/Timeline/TimelineItem/RowMenu/index.js |
| EL-06 | bruno | Timeline/CompareRuns | UI component | added | packages/bruno-app/src/components/ResponsePane/Timeline/CompareRuns/index.js |
| EL-07 | bruno | Timeline/CompareDiff | UI component | added | packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/index.js |
| EL-08 | bruno | CompareDiff/RequestSection | UI component | added | packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/RequestSection.js |
| EL-09 | bruno | CompareDiff/ResponseSection | UI component | added | packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/ResponseSection.js |
| EL-10 | bruno | CompareDiff/BodyDiff | UI component | added | packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/BodyDiff.js |
| EL-11 | bruno | CompareDiff/Summary | UI component | added | packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/Summary.js |
| EL-12 | bruno | CompareDiff/Notice | UI component | added | packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/Notice.js |
| EL-13 | bruno | CompareDiff/ChangeNavigation | UI component | added | packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/ChangeNavigation.js |
| EL-14 | bruno | CompareDiff/useCompareResult | hook | added | packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/useCompareResult.js |
| EL-15 | bruno | utils/compare/compareEntries | module | added | packages/bruno-app/src/utils/compare/compareEntries.js |
| EL-16 | bruno | utils/compare/jsonDiff | module | added | packages/bruno-app/src/utils/compare/jsonDiff.js |
| EL-17 | bruno | utils/compare/bodyDiff | module | added | packages/bruno-app/src/utils/compare/bodyDiff.js |
| EL-18 | bruno | utils/compare/mask | module | added | packages/bruno-app/src/utils/compare/mask.js |
| EL-19 | bruno | utils/compare/requestAdapter | module | added | packages/bruno-app/src/utils/compare/requestAdapter.js |
| EL-20 | bruno | utils/compare/diffWorker, createDiffWorker | module | added | packages/bruno-app/src/utils/compare/diffWorker.js |
| EL-21 | bruno | utils/compare/largeBody | module | added | packages/bruno-app/src/utils/compare/largeBody.js |
| EL-22 | bruno | utils/compare/selection, runKey | module | added | packages/bruno-app/src/utils/compare/selection.js |
| EL-23 | bruno | utils/compare/secretsForCompare | module | added | packages/bruno-app/src/utils/compare/secretsForCompare.js |
| EL-24 | bruno | packages/bruno-common/src/redaction | module | added | packages/bruno-common/src/redaction/ (rules.ts, url.ts, value.ts) |
| EL-25 | bruno | packages/bruno-electron/src/ipc/ai/context.js | module | modified | packages/bruno-electron/src/ipc/ai/context.js |
| EL-26 | bruno | packages/bruno-app/README.md | documentation | added | packages/bruno-app/README.md (diff licence line) |

## Automation repositories

| Scope | Automation | Tool | Repository | Tooling | Tool source |
|---|---|---|---|---|---|
| UI | UI tests | Jest (DOM, jsdom) with @testing-library/react | bruno | established | packages/bruno-app/package.json (jest, @testing-library/react) |
| Unit | Unit tests | Jest (node) | bruno | established | packages/bruno-electron/package.json, packages/bruno-common/package.json |
| E2E | E2E tests | Playwright (Electron) | bruno | established | playwright.config.ts |
| API | API tests | none | bruno | not supported | no HTTP interface of its own (proposal.md Impact) |

## Item scope

| Item | Elements | Level | Repository | Runnable now | Existing test | Reason |
|---|---|---|---|---|---|---|
| AC-001 | EL-06, EL-22 | UI | bruno | yes | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareRuns/index.spec.js::S1/AC-1 is enabled only when two runs can be compared | toolbar part covered; row menu part in AC-004 |
| AC-002 | EL-06 | UI | bruno | yes | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareRuns/index.spec.js::S1/AC-1 is disabled with the selection tooltip for one selection | disabled state for one run |
| AC-003 | EL-06, EL-22 | UI | bruno | yes | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareRuns/index.spec.js::S1/AC-1 shows that runs of different requests cannot be compared | different requests blocked |
| AC-004 | EL-05 | UI | bruno | yes | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/TimelineItem/RowMenu/index.spec.js::S1/AC-1 lists the runs of the same request and opens a diff with the chosen one | row menu |
| AC-005 | EL-07, EL-11 | UI | bruno | yes | - | display controls |
| AC-006 | EL-07 | UI | bruno | yes | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/index.spec.js::S1/AC-2 swaps the A and B labels | label swap |
| AC-007 | EL-08, EL-09, EL-10 | UI | bruno | yes | - | row highlight, colour not checked by any test (RISK-008) |
| AC-008 | EL-08 | UI | bruno | yes | - | metadata rows |
| AC-009 | EL-07 | UI | bruno | yes | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/index.spec.js::S1/AC-2 shows No differences found for identical runs | identical runs |
| AC-010 | EL-08 | UI | bruno | yes | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/RequestSection.spec.js::S1/AC-2 counts a changed query parameter once and shows it as changed | count once |
| AC-011 | EL-08, EL-15 | UI | bruno | yes | - | header case rule |
| AC-012 | EL-19 | UI | bruno | yes | - | repeated query rule |
| AC-013 | EL-16 | UI | bruno | yes | - | key order |
| AC-014 | EL-16 | UI | bruno | yes | - | array order |
| AC-015 | EL-10, EL-17 | UI | bruno | yes | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/BodyDiff.spec.js::S1/AC-3 shows No differences found for each body block without changes | unchanged body blocks |
| AC-016 | EL-10 | UI | bruno | yes | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/BodyDiff.spec.js::S1/AC-3 hides unchanged lines with Show only changes | hide unchanged lines |
| AC-017 | EL-17 | UI | bruno | yes | - | mixed body types |
| AC-018 | EL-08, EL-18 | UI | bruno | yes | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/RequestSection.spec.js::S1/AC-4 shows two different Authorization values as changed without their raw values in the DOM | masked header |
| AC-019 | EL-10, EL-18 | UI | bruno | yes | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/BodyDiff.spec.js::S1/AC-4 shows masked body values from the diff model | body key masking (partial: key list in AC-027) |
| AC-020 | EL-07, EL-23 | UI | bruno | yes | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/index.spec.js::S1/AC-4 masks a secret value in a body | secret in body |
| AC-021 | EL-08, EL-18 | UI | bruno | yes | - | masked query value in URL |
| AC-022 | EL-18, EL-23 | UI | bruno | yes | - | threshold rule (TR-002) |
| AC-023 | EL-23 | UI | bruno | yes | - | changed secret |
| AC-024 | EL-23 | UI | bruno | yes | - | removed secret |
| AC-025 | EL-18 | UI | bruno | yes | - | key name kept |
| AC-026 | EL-08 | UI | bruno | yes | - | DOM check (covered by the Authorization test in AC-018) |
| AC-027 | EL-24, EL-18 | UI | bruno | yes | - | shared rules for body keys |
| AC-028 | EL-09 | UI | bruno | yes | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/ResponseSection.spec.js::S1/AC-5 lists a failed run error as changed in the response section | failed run |
| AC-029 | EL-09 | UI | bruno | yes | - | cancelled run |
| AC-030 | EL-07, EL-14, EL-20 | UI | bruno | yes | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/index.spec.js::S1/AC-6 shows a progress indicator until the comparison is done | progress |
| AC-031 | EL-21 | UI | bruno | yes | - | 5 MB truncation |
| AC-032 | EL-15 | Unit | bruno | yes | - | read-only: unit check of the engine |
| AC-033 | EL-16, EL-17 | UI | bruno | yes | - | invalid JSON fallback |
| AC-034 | EL-07, EL-12 | UI | bruno | yes | - | removed run notice |
| REQ-001 | EL-01, EL-02, EL-06 | UI | bruno | yes | - | selection |
| REQ-002 | EL-07, EL-11 | UI | bruno | yes | - | display controls |
| REQ-003 | EL-08, EL-09 | UI | bruno | yes | - | row results |
| REQ-004 | EL-16, EL-17 | UI | bruno | yes | - | JSON and text |
| REQ-005 | EL-08, EL-18 | UI | bruno | yes | - | header and query masking |
| REQ-006 | EL-18, EL-23 | UI | bruno | yes | - | secret masking |
| REQ-007 | EL-09 | UI | bruno | yes | - | failed and cancelled runs |
| REQ-008 | EL-14, EL-20, EL-21 | UI | bruno | yes | - | progress and truncation |
| REQ-009 | EL-15 | Unit | bruno | yes | - | read-only engine |
| REQ-010 | EL-07, EL-16 | UI | bruno | yes | - | fallback and removed run |
| NFR-001 | EL-20 | E2E | bruno | yes | - | timing; not measured by any test |
| NFR-002 | EL-20, EL-21 | E2E | bruno | yes | - | timing; not measured by any test |
| NFR-003 | EL-10, EL-13 | E2E | bruno | yes | - | scroll FPS; not measured by any test |
| NFR-004 | EL-07 | UI | bruno | yes | - | failure handling |
| NFR-005 | EL-16, EL-17 | UI | bruno | yes | - | fallback notice |
| NFR-006 | EL-15 | Unit | bruno | yes | - | log content |
| NFR-007 | EL-07 | Blocked | bruno | no | - | no analytics code exists; see RISK-001 |
| NFR-008 | EL-01, EL-02 | E2E | bruno | yes | - | timeline size; not measured |
| TR-001 | EL-15, EL-18 | UI | bruno | yes | - | raw status rule |
| TR-002 | EL-18, EL-23 | UI | bruno | yes | - | threshold rule |
| TR-003 | EL-14 | UI | bruno | yes | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/useCompareResult.spec.js::S1/AC-6 runs the comparison in a worker and returns no result until the worker sends one | worker rule |
| TR-004 | EL-24, EL-25 | Unit | bruno | yes | bruno:packages/bruno-electron/src/ipc/ai/context.spec.js::masks sensitive header / param values | shared rules keep AI output |

## Regression targets

| ID | Target | Elements | Source | Existing test |
|---|---|---|---|---|
| REG-001 | Timeline entry rows: status colours, body and response views | EL-03 | proposal.md Impact | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/TimelineItem/index.spec.js |
| REG-002 | Routing of run entries into collection.timeline (requestUid, scripted and oauth2 entries) | EL-01 | design.md Context | bruno:packages/bruno-app/src/providers/ReduxStore/slices/collections/timeline-routing.spec.js |
| REG-003 | Runner timeline entries | EL-01 | proposal.md Impact | bruno:packages/bruno-app/src/components/ResponsePane/RunnerTimeline/index.spec.js |
| REG-004 | Request timeline E2E | EL-01, EL-03 | proposal.md Impact | bruno:tests/request/timeline |
| REG-005 | Timeline headers E2E | EL-03 | proposal.md Impact | bruno:tests/response/timeline-headers/timeline-headers.spec.ts |
| REG-006 | Response time E2E | EL-03 | proposal.md Impact | bruno:tests/response/response-time.spec.ts |
| REG-007 | AI context output (masked headers and params) | EL-25 | design.md Decisions | bruno:packages/bruno-electron/src/ipc/ai/context.spec.js::masks sensitive header / param values |
| REG-008 | Timeline utilities | EL-01 | proposal.md Impact | bruno:packages/bruno-app/src/utils/timeline/index.spec.js |

## Risks

| ID | Risk | Elements | Items | Source |
|---|---|---|---|---|
| RISK-001 | Analytics events of the feature file are not implemented | EL-07 | NFR-007 | feature file; no analytics code found |
| RISK-002 | Performance and scrolling targets are not measured by any test | EL-20, EL-21, EL-10 | NFR-001, NFR-002, NFR-003, NFR-008 | feature file; proposal.md Left to the test flow |
| RISK-003 | The worker is not checked in the packaged build under the Electron content security policy | EL-20 | TR-003 | proposal.md tasks 2.8 |
| RISK-004 | A change to the shared rules in @usebruno/common also changes the AI context output | EL-24, EL-25 | TR-004 | design.md Decisions |
| RISK-005 | A secret changed or removed after the run is not value-masked | EL-23 | AC-023, AC-024 | design.md Decisions |
| RISK-006 | A secret shorter than 4 characters is not value-masked | EL-18, EL-23 | AC-022, TR-002 | design.md Open Questions |
| RISK-007 | Header names in the timeline history are shown unmasked | EL-03 | REG-001 | design.md Context |
| RISK-008 | Row colours in the diff are not checked by any test | EL-08, EL-09, EL-10 | AC-007 | verification.md W2 |

## Environment needs

- Node 20.18.1 for packages/bruno-app (Jest, build); Node 24 for packages/bruno-electron suites that need node:sqlite.
- npm ci at the repository root; build packages/bruno-common before packages/bruno-app.
- E2E: npm run dev:web (started by playwright.config.ts) and the Playwright Electron browser; the timeline tests use a local test server on port 8081.
- No external service; no seeded data beyond the test fixtures.

## Process notes

- The task description carried only the "Feature file:" line; the story facts come from /workspace/stories/response_comparison_diff_mode/story.md.
- The spec is in the archived change folder, not in a specs/NNN folder.
- No CI run exists for the code commit 308ba9900 (implementation verification.md W1).
- Lint has 0 errors and 1511 warnings (verification.md).

## Counts

Acceptance criteria: 34. Requirements: 22. Items by Level: E2E 4, UI 47, API 0, Unit level 4, Manual 0, Covered elsewhere 0, Blocked 1. Items with an existing test: 16.
