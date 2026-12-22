Status: updated
Step: Update
Schema: spec-driven
Pass: 1
Round: 3
Validation: passed (CLI 2.4.2 at /workdir/tools/openspec, openspec validate --strict)

## Changed
- specs/request-history-compare/spec.md: JSON structural comparison covers request bodies too (FR-3); the request requirement states that the URL row excludes the query string so a changed query parameter counts once, with a scenario; the body key masking requirement covers form bodies (urlencoded, multipart) and text diffs of JSON (above 5 MB, invalid JSON, EC-2), with five AC-4 scenarios. Reviewer request, round 3.
- proposal.md: What Changes, Impact and Test Scope name the same masking shapes and the counting rule; task 2.4 creates packages/bruno-app/README.md (validation finding A1); Clarifications records the four answers; Traceability adds task 2.5 to AC-4 and moves AC-6 to tasks 2.8, 2.9. Reviewer request, round 3.
- design.md: body key masking per shape (JSON path, form field name, text-diff lines); URL row compares without query string. Reviewer request, round 3.
- tasks.md: 2.2 covers request bodies; 2.4 creates the README (A1); 2.5 produces form pairs; 2.6 masks all body shapes; 2.7 split: keeps failed-run, deleted-entry and invalid-JSON handling; new 2.9 holds the 5 MB truncation (A2, reviewer split); 4.2 counts the query once; 4.4 split: body rows, display modes and masked display; new 4.7 holds change navigation (A2). All new and changed tasks are unticked.
- status.md: this file.
