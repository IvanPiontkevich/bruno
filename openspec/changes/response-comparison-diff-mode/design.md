## Context
See proposal.md - Why. The History is the per-request Timeline in `packages/bruno-app` (collection.timeline, in memory, no id per entry). An HTTP run is identified by `requestUid` with `type === 'request'`; a run without one falls back to `{itemUid}:{timestamp}`. Headers in history are an object, not an array; the Timeline renders them unmasked. The name-based masking rules live in `packages/bruno-electron/src/ipc/ai/context.js` (CommonJS, main process) and the renderer cannot import them.

## Goals / Non-Goals
- Goals: compare two HTTP runs of one request in the app, locally, with masking applied before render; reuse the existing diff display components where they fit.
- Non-Goals: cross-request comparison, export, ignore rules, persistence of history, gRPC and WebSocket entries, and any change to the request engine or IPC.

## Decisions
- **Masking rules move to `@usebruno/common`** (new folder `packages/bruno-common/src/redaction/`). Both bruno-app and bruno-electron depend on it; it has zero runtime dependencies and no Node built-ins. Alternatives: a copy in bruno-app (drifts from the main process rules, rejected); reuse of `masked-editor.js` (CodeMirror-bound, no name rules, rejected). bruno-electron `context.js` re-imports the rules and keeps its response-shape and prompt functions, so its behaviour does not change.
- **Value-based masking** of enabled secret variable values, using the values `getEnvironmentVariablesMasked` already reads (`packages/bruno-app/src/utils/collections/index.js`). Needed because history holds interpolated values that a name rule cannot see. Limit: a secret changed since the run, or removed from the environment, is not matched.
- **Run key and selection state** live in the Timeline list (`ResponsePane/Timeline/`), keyed by `requestUid` with `type === 'request'`, fallback `{itemUid}:{timestamp}`. The stored entries do not change.
- **Diff model in `packages/bruno-app/src/utils/compare/`**, pure functions with unit tests: `jsonDiff.js` (structural: sorted keys, array order significant, paths as `$.a.b[2]`), `bodyDiff.js` (text via `diffLines` from `diff` 5.2.2, binary by size and hash), `requestAdapter.js` (history `requestSent` object to the array shape of the VisualDiffViewer sections: headers as `{name, value}` matched case-insensitively, query pairs parsed from the URL, body mode from content type), `mask.js` (applies the shared rules and value masking), `compareEntries.js` (combines the above, handles failed runs, invalid JSON fallback and the 5 MB truncation), `diffWorker.js` (runs `compareEntries` in a Web Worker; tests call the function directly).
- **Display** reuses `components/Git/VisualDiffViewer` section components for the Request section (through the adapter) and the row and navigation pattern of `components/OpenAPISyncTab/SpecDiffModal` for the body, with CodeMirror as the viewer. The Diff view is a modal (exploration Question 3).
- **Dependencies**: none new. `diff` 5.2.2 is reused; its licence is checked by task 2.4.

## Risks / Trade-offs
- Large bodies block the main thread → diff runs in a worker with a progress indicator; above 5 MB a truncated diff with a warning.
- Masking regression would expose secrets → masking is applied in `compareEntries` before any rendering, and each rule has its own unit test.
- Row menu adds a new UI component to the Timeline → kept additive; the toolbar button is the primary entry.

## Migration Plan
None: new feature, no data migration. The moved masking rules keep their names and behaviour in bruno-electron.

## Open Questions
None.
