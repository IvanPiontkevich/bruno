# Traceability matrix

Story: response_comparison_diff_mode (issue: https://github.com/IvanPiontkevich/bruno/issues/1, merge request: https://github.com/IvanPiontkevich/bruno/pull/2, specification: openspec/changes/archive/2026-12-23-response-comparison-diff-mode)
Spec at: 9262acf323eef84cdb3f8399d1f0de5f411737cd
Test cases pass: 2

## Matrix

| AC id | Requirement id | Test case id | Automation | Tool | Repository | Automated test |
|---|---|---|---|---|---|---|
| AC-001 | REQ-001 | [TC-001](test-cases/TC-001.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareRuns/index.spec.js::S1/AC-1 is enabled only when two runs can be compared |
| AC-002 | - | [TC-002](test-cases/TC-002.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareRuns/index.spec.js::S1/AC-1 is disabled with the selection tooltip for one selection |
| AC-003 | - | [TC-003](test-cases/TC-003.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareRuns/index.spec.js::S1/AC-1 shows that runs of different requests cannot be compared |
| AC-004 | - | [TC-004](test-cases/TC-004.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/TimelineItem/RowMenu/index.spec.js::S1/AC-1 lists the runs of the same request and opens a diff with the chosen one |
| AC-005 | REQ-002 | [TC-005](test-cases/TC-005.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/index.spec.js::Inline layout, Show only changes and Ignore whitespace can be set in the Diff view |
| AC-006 | - | [TC-006](test-cases/TC-006.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/index.spec.js::S1/AC-2 swaps the A and B labels |
| AC-007 | REQ-003 | [TC-007](test-cases/TC-007.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/RequestSection.spec.js::S1/AC-2 highlights a changed query parameter row and leaves the unchanged row unhighlighted |
| - | RISK-008 | [TC-007](test-cases/TC-007.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/RequestSection.spec.js::S1/AC-2 highlights a changed query parameter row and leaves the unchanged row unhighlighted |
| AC-008 | REQ-003 | [TC-008](test-cases/TC-008.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/RequestSection.spec.js::S1/AC-2 shows a changed request method with both values |
| AC-009 | - | [TC-009](test-cases/TC-009.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/index.spec.js::S1/AC-2 shows No differences found for identical runs |
| AC-010 | - | [TC-010](test-cases/TC-010.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/RequestSection.spec.js::S1/AC-2 counts a changed query parameter once and shows it as changed |
| AC-011 | REQ-003 | [TC-011](test-cases/TC-011.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/RequestSection.spec.js::header names are compared case-insensitively and header values are not |
| AC-012 | REQ-003 | [TC-012](test-cases/TC-012.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/RequestSection.spec.js::A repeated query parameter is compared by its position among the same names |
| AC-013 | REQ-004 | [TC-013](test-cases/TC-013.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/BodyDiff.spec.js::S1/AC-3 ignores object key order in a JSON comparison |
| AC-014 | - | [TC-014](test-cases/TC-014.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/BodyDiff.spec.js::S1/AC-3 reports each moved array element with its array path |
| AC-015 | REQ-004 | [TC-015](test-cases/TC-015.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/BodyDiff.spec.js::S1/AC-3 shows No differences found for each body block without changes |
| AC-016 | - | [TC-016](test-cases/TC-016.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/BodyDiff.spec.js::S1/AC-3 hides unchanged lines with Show only changes |
| AC-017 | REQ-004 | [TC-017](test-cases/TC-017.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/ResponseSection.spec.js::A JSON body against an HTML body falls back to a text diff |
| AC-018 | REQ-005 | [TC-018](test-cases/TC-018.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/RequestSection.spec.js::S1/AC-4 shows two different Authorization values as changed without their raw values in the DOM |
| AC-026 | - | [TC-018](test-cases/TC-018.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/RequestSection.spec.js::S1/AC-4 shows two different Authorization values as changed without their raw values in the DOM |
| - | TR-001 | [TC-018](test-cases/TC-018.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/RequestSection.spec.js::S1/AC-4 shows two different Authorization values as changed without their raw values in the DOM |
| AC-019 | REQ-006 | [TC-019](test-cases/TC-019.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/BodyDiff.spec.js::S1/AC-4 shows masked body values from the diff model |
| AC-020 | - | [TC-020](test-cases/TC-020.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/index.spec.js::S1/AC-4 masks a secret value in a body |
| AC-021 | REQ-005 | [TC-021](test-cases/TC-021.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/RequestSection.spec.js::S1/AC-4 shows a masked query parameter in the URL without its raw value |
| AC-022 | - | [TC-022](test-cases/TC-022.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/Redaction.spec.js::S1/AC-4 shows a secret shorter than four characters without value masking |
| - | TR-002 | [TC-022](test-cases/TC-022.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/Redaction.spec.js::S1/AC-4 shows a secret shorter than four characters without value masking |
| - | RISK-006 | [TC-022](test-cases/TC-022.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/Redaction.spec.js::S1/AC-4 shows a secret shorter than four characters without value masking |
| AC-023 | - | [TC-023](test-cases/TC-023.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/Redaction.spec.js::S1/AC-4 shows a secret changed since the run without value masking |
| - | RISK-005 | [TC-023](test-cases/TC-023.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/Redaction.spec.js::S1/AC-4 shows a secret changed since the run without value masking |
| AC-024 | - | [TC-024](test-cases/TC-024.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/Redaction.spec.js::S1/AC-4 shows a secret removed from the environment without value masking |
| AC-025 | - | [TC-025](test-cases/TC-025.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/Redaction.spec.js::S1/AC-4 keeps the key name next to a masked value |
| AC-027 | REQ-006 | [TC-026](test-cases/TC-026.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/Redaction.spec.js::S1/AC-4 marks a form password field as changed by name without its values |
| AC-028 | REQ-007 | [TC-027](test-cases/TC-027.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/ResponseSection.spec.js::S1/AC-5 lists a failed run error as changed in the response section |
| AC-029 | - | [TC-028](test-cases/TC-028.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/Notice.spec.js::S1/AC-5 shows a cancelled run as failed in the notice |
| AC-030 | REQ-008 | [TC-029](test-cases/TC-029.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/index.spec.js::S1/AC-6 shows a progress indicator until the comparison is done |
| - | TR-003 | [TC-029](test-cases/TC-029.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/index.spec.js::S1/AC-6 shows a progress indicator until the comparison is done |
| AC-031 | - | [TC-030](test-cases/TC-030.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/Notice.spec.js::S1/AC-6 compares a 6 MB body as text only and shows the large body notice |
| AC-033 | REQ-010 | [TC-031](test-cases/TC-031.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/Notice.spec.js::An invalid JSON body falls back to a text diff without an error, and a diff failure does not crash the view |
| - | NFR-004 | [TC-031](test-cases/TC-031.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/Notice.spec.js::An invalid JSON body falls back to a text diff without an error, and a diff failure does not crash the view |
| - | NFR-005 | [TC-031](test-cases/TC-031.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/Notice.spec.js::An invalid JSON body falls back to a text diff without an error, and a diff failure does not crash the view |
| AC-034 | - | [TC-032](test-cases/TC-032.md) | E2E/UI | Jest (DOM, jsdom) with @testing-library/react | bruno | bruno:packages/bruno-app/src/components/ResponsePane/Timeline/CompareDiff/Notice.spec.js::a run deleted while the Diff view is open shows a notice and no crash |
| - | NFR-001 | [TC-033](test-cases/TC-033.md) | E2E/UI | Playwright (Electron) | bruno | bruno:tests/response/compare-diff-performance.spec.ts::A diff of bodies up to 1 MB renders in under 1 s (p95) |
| - | RISK-002 | [TC-033](test-cases/TC-033.md) | E2E/UI | Playwright (Electron) | bruno | bruno:tests/response/compare-diff-performance.spec.ts::A diff of bodies up to 1 MB renders in under 1 s (p95) |
| - | NFR-002 | [TC-034](test-cases/TC-034.md) | E2E/UI | Playwright (Electron) | bruno | bruno:tests/response/compare-diff-performance.spec.ts::A diff of bodies up to 5 MB renders in under 3 s and the window keeps responding |
| - | RISK-002 | [TC-034](test-cases/TC-034.md) | E2E/UI | Playwright (Electron) | bruno | bruno:tests/response/compare-diff-performance.spec.ts::A diff of bodies up to 5 MB renders in under 3 s and the window keeps responding |
| - | NFR-003 | [TC-035](test-cases/TC-035.md) | E2E/UI | Playwright (Electron) | bruno | bruno:tests/response/compare-diff-performance.spec.ts::Scrolling and change navigation keep at least 50 FPS for up to 10 000 lines |
| - | RISK-002 | [TC-035](test-cases/TC-035.md) | E2E/UI | Playwright (Electron) | bruno | bruno:tests/response/compare-diff-performance.spec.ts::Scrolling and change navigation keep at least 50 FPS for up to 10 000 lines |
| - | NFR-008 | [TC-036](test-cases/TC-036.md) | E2E/UI | Playwright (Electron) | bruno | bruno:tests/response/compare-diff-performance.spec.ts::A timeline of 1000 runs still opens the Diff view when two runs are compared |
| - | RISK-002 | [TC-036](test-cases/TC-036.md) | E2E/UI | Playwright (Electron) | bruno | bruno:tests/response/compare-diff-performance.spec.ts::A timeline of 1000 runs still opens the Diff view when two runs are compared |

## Not covered

- AC-032 (unit level, no case)
- REQ-009 (unit level, no case)
- NFR-006 (unit level, no case)
- TR-004 (unit level, existing electron test)
- REG-001 (existing Timeline row suite, not walked by a case this pass)
- REG-002 (unit-level regression, no case in this pass)
- REG-003 (existing runner timeline suite, not walked by a case this pass)
- REG-004 (existing request/response E2E suite, not walked by a case this pass)
- REG-005 (existing request/response E2E suite, not walked by a case this pass)
- REG-006 (existing request/response E2E suite, not walked by a case this pass)
- REG-007 (unit-level regression, no case in this pass)
- REG-008 (unit-level regression, no case in this pass)
- RISK-001 (blocked: NFR-007 analytics events have no code)
- RISK-003 (needs the packaged build under CSP, not in the environment needs)
- RISK-004 (unit level, TR-004)
- RISK-007 (history rows, covered by no case in this pass)
- NFR-007 (untestable, see analysis.md)

## Item IDs

Item IDs and TC IDs are fixed: later workflows keep them, never renumber them and never give one of them another meaning; a new item or case takes the next free number. Spec ID is the ID the specification or the project rules give the item ("-" when the ID is the test plan's own): a test title carries the Spec ID, never the item ID. This list is part of the test plan: Matrix Update leaves it as it is.

- AC-001: Spec ID S1/AC-1; Acceptance criteria; Compare Runs is enabled only when exactly two HTTP runs of the same request are selected
- AC-002: Spec ID S1/AC-1; Acceptance criteria; Compare Runs is disabled with a tooltip when one or three runs are selected
- AC-003: Spec ID S1/AC-1; Acceptance criteria; Runs of different requests cannot be compared
- AC-004: Spec ID S1/AC-1; Acceptance criteria; The row menu lists the runs of the same request and opens a diff with the chosen one
- AC-005: Spec ID -; Acceptance criteria; Display mode and filters can be changed in the diff view
- AC-006: Spec ID S1/AC-2; Acceptance criteria; Swapping A and B exchanges the labels and the comparison direction
- AC-007: Spec ID S1/AC-2; Acceptance criteria; A changed request field is highlighted in its row
- AC-008: Spec ID S1/AC-2; Acceptance criteria; Request metadata differences are shown in the request section
- AC-009: Spec ID S1/AC-2; Acceptance criteria; Identical runs show "No differences found"
- AC-010: Spec ID S1/AC-2; Acceptance criteria; A changed query parameter is counted once and shown as changed
- AC-011: Spec ID BR-4; Acceptance criteria; Header names are compared case-insensitively
- AC-012: Spec ID -; Acceptance criteria; A repeated query parameter is compared by its position among the same names
- AC-013: Spec ID S1/AC-3; Acceptance criteria; Object key order is ignored in the JSON comparison
- AC-014: Spec ID S1/AC-3; Acceptance criteria; Array order is significant in the JSON comparison
- AC-015: Spec ID S1/AC-3; Acceptance criteria; A JSON request body is compared structurally and unchanged blocks show "No differences found"
- AC-016: Spec ID S1/AC-3; Acceptance criteria; Unchanged lines can be hidden with "Show only changes"
- AC-017: Spec ID EC-2; Acceptance criteria; A JSON body in one run and an HTML body in the other run fall back to a text diff
- AC-018: Spec ID S1/AC-4; Acceptance criteria; Two different Authorization values are shown as changed without their raw values in the DOM
- AC-019: Spec ID S1/AC-4; Acceptance criteria; A body value of a masked key is shown masked from the diff model
- AC-020: Spec ID S1/AC-4; Acceptance criteria; A secret environment value found in a body is masked in the diff
- AC-021: Spec ID S1/AC-4; Acceptance criteria; A masked query parameter in the URL is shown without its raw value
- AC-022: Spec ID S1/AC-4; Acceptance criteria; A secret value shorter than 4 characters is not value-masked
- AC-023: Spec ID S1/AC-4; Acceptance criteria; A secret that changed since the run is not value-masked, and the run is shown unmasked by its key
- AC-024: Spec ID S1/AC-4; Acceptance criteria; A secret removed from the environment is not value-masked
- AC-025: Spec ID S1/AC-4; Acceptance criteria; Masked values keep their key name in the shown row
- AC-026: Spec ID S1/AC-4; Acceptance criteria; The raw Authorization value is not in the DOM of the request section
- AC-027: Spec ID S1/AC-4; Acceptance criteria; Masking of body keys uses the shared rules of the AI context
- AC-028: Spec ID S1/AC-5; Acceptance criteria; A failed run error is listed as changed in the response section
- AC-029: Spec ID S1/AC-5; Acceptance criteria; A cancelled run can be selected and is shown with its status
- AC-030: Spec ID S1/AC-6; Acceptance criteria; A progress indicator is shown until the comparison is done
- AC-031: Spec ID S1/AC-6; Acceptance criteria; A body above 5 MB is truncated and the view says so
- AC-032: Spec ID -; Acceptance criteria; The diff is read-only: no run, body or environment is changed
- AC-033: Spec ID -; Acceptance criteria; An invalid JSON body falls back to a text diff without an error
- AC-034: Spec ID -; Acceptance criteria; A run deleted while the diff is open shows a notice and no crash
- REQ-001: Spec ID -; Functional requirements; Runs are selected by checkbox or Ctrl/Cmd+click; Compare Runs is enabled only for exactly two runs of the same request; a third selection is blocked with a notice
- REQ-002: Spec ID -; Functional requirements; The diff view has display controls (mode, show only changes) and A/B labels that can be swapped
- REQ-003: Spec ID -; Functional requirements; Request and response differences are shown per row, with counts and "No differences found" for identical runs
- REQ-004: Spec ID -; Functional requirements; Bodies are compared structurally when both are JSON (key order ignored, array order significant), otherwise as text
- REQ-005: Spec ID -; Functional requirements; Sensitive header and query values are shown as changed without their raw values
- REQ-006: Spec ID -; Functional requirements; Secret values and sensitive body keys are masked in the diff; masking follows the threshold and the removal rules
- REQ-007: Spec ID -; Functional requirements; Failed and cancelled runs are compared through their status and error
- REQ-008: Spec ID -; Functional requirements; Comparisons run in the background with progress; large bodies are truncated
- REQ-009: Spec ID -; Functional requirements; The diff is local and read-only
- REQ-010: Spec ID -; Functional requirements; A failed diff step falls back to a simpler view and a removed run is reported
- NFR-001: Spec ID -; Non-functional requirements; A diff of bodies up to 1 MB renders in under 1 s (p95)
- NFR-002: Spec ID -; Non-functional requirements; A diff of bodies up to 5 MB renders in under 3 s without blocking the window
- NFR-003: Spec ID -; Non-functional requirements; Scrolling and change navigation keep at least 50 FPS for up to 10 000 lines
- NFR-004: Spec ID -; Non-functional requirements; A diff failure never crashes the app or changes the history
- NFR-005: Spec ID -; Non-functional requirements; A structural diff error falls back to a text diff automatically and says so
- NFR-006: Spec ID -; Non-functional requirements; Error logs record only the size and the content type, never body content
- NFR-007: Spec ID -; Non-functional requirements; Analytics events are sent for open, selection and swap of the diff
- NFR-008: Spec ID -; Non-functional requirements; A history of 1000 or more entries does not slow the timeline
- TR-001: Spec ID -; Technical requirements; The change status is computed on raw values; masking changes only the shown strings
- TR-002: Spec ID -; Technical requirements; A secret shorter than 4 characters after trimming, or empty, is never value-masked
- TR-003: Spec ID -; Technical requirements; Diffs run in a worker; no result is shown until the worker answers
- TR-004: Spec ID -; Technical requirements; Redaction rules are shared from @usebruno/common; bruno-electron AI context output is unchanged
- REG-001: Spec ID -; Regression targets; 
- REG-002: Spec ID -; Regression targets; 
- REG-003: Spec ID -; Regression targets; 
- REG-004: Spec ID -; Regression targets; 
- REG-005: Spec ID -; Regression targets; 
- REG-006: Spec ID -; Regression targets; 
- REG-007: Spec ID -; Regression targets; 
- REG-008: Spec ID -; Regression targets; 
- RISK-001: Spec ID -; Risks; Analytics events of the feature file are not implemented
- RISK-002: Spec ID -; Risks; Performance and scrolling targets are not measured by any test
- RISK-003: Spec ID -; Risks; The worker is not checked in the packaged build under the Electron content security policy
- RISK-004: Spec ID -; Risks; A change to the shared rules in @usebruno/common also changes the AI context output
- RISK-005: Spec ID -; Risks; A secret changed or removed after the run is not value-masked
- RISK-006: Spec ID -; Risks; A secret shorter than 4 characters is not value-masked
- RISK-007: Spec ID -; Risks; Header names in the timeline history are shown unmasked
- RISK-008: Spec ID -; Risks; Row colours in the diff are not checked by any test
