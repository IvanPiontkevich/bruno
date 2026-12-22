Status: updated
Step: Update
Schema: spec-driven
Pass: 1
Round: 2
Validation: passed
Open questions: confirm the 4-character value-match threshold (design.md Open Questions; default taken, does not block)

## Changed
- proposal.md: Impact adds packages/bruno-app/README.md (A1); Traceability lists all covering tasks (A2); Documentation changed to none, task 5.1 dropped (item 7); Ctrl/Cmd+D not in this release (item 9); repeated query keys, EC-2, BR-4, raw-value status, body keys, value rule, 5 MB truncated text diff, packaged-build check left to the test flow (items 3-6, 8); Clarifications extended.
- design.md: masking names resolved via getEnvironmentVariables and getGlobalEnvironmentVariables, global secrets included, value rule for empty and under-4-character values (blocking AC-4, design item); status on raw values, rows rendered by RequestSection and ResponseSection, VisualDiff components unchanged (blocking AC-4); query pairs ordered; 5 MB truncated text diff; body key masking.
- specs/request-history-compare/spec.md: scenarios for EC-2, BR-4, repeated query parameters, access_token body key, empty or short secret value; 5 MB truncated text diff; no Ctrl/Cmd+D shortcut; long requirements split for validation.
- tasks.md: 1.3 (value rule), 2.3 (EC-2), 2.5 (raw ordered pairs, no masking), 2.6 (display masking, names from both environment helpers, value rule), 2.7 (raw status first, text truncation), 2.8 (unchanged text; packaged-build check recorded under Left to the test flow), 4.2 (rows rendered by the section, different Authorization values changed and masked, test), 4.4 (access_token masked display); 5.1 deleted.
- implementation.md: none (no implementation folder yet).
