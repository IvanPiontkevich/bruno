## Context
Bruno keeps responses in memory on the request item (`responseReceived` in `packages/bruno-app/src/providers/ReduxStore/slices/collections/index.js`, item response set at line 694). Collections are plain files; the renderer reads and writes them only through Electron IPC handlers in `packages/bruno-electron/src/ipc/`, which check the path is inside the collection. The change adds a structure baseline per request, stored under `.schemas/` in the collection, compared on every completed response, and checked before export. The exploration and the proposal fix the behaviour; this document fixes the technical contracts the tasks build to.

## Goals / Non-Goals
- Goals: one pure comparison module with no Electron or React imports; one file per request baseline; IPC contract that both the renderer and the main process implement exactly; every file operation that moves or deletes a request also moves or deletes its baseline.
- Non-Goals: the collection runner, `bru run` failing on mismatch, gRPC and WebSocket, persistence of comparison results, wildcard ignore paths (see proposal "Out of this change").

## Decisions

### D1 Pure module location
The inference, comparison, ignore and file-format code lives in `packages/bruno-app/src/utils/schema-baseline/` (`infer.js`, `compare.js`, `ignore.js`, `format.js`, `constants.js`, `export-check.js`), with `*.spec.js` next to each. Alternative considered: `bruno-common`, rejected because only the renderer uses it and it would need a build step (`npm run build:bruno-common`) before tests. The main process imports the same document format only through JSON; it does not import the module.

### D2 Constants
`constants.js` defines `MAX_RESPONSE_BYTES = 10 * 1024 * 1024` (aligned with the existing 10 MB threshold in `QueryResult/index.js` and `LargeResponseWarning/index.js`) and `MAX_SCHEMA_DEPTH = 32`. Response size is the byte length of the body as received; depth is the nesting level of objects and arrays in the parsed JSON.

### D3 Structure notation
A path is written with dots for object keys and `[]` for array items, for example `data.items[].price`. The root is the empty path and is named `$`. A path maps to a sorted array of JSON types (`string`, `number`, `boolean`, `object`, `array`, `null`). A root type change is one entry at `$`. Values are never read into the document.

### D4 Baseline file
Path: `<collection>/.schemas/<request path without extension>.json`, for example `.schemas/users/get-user.json` for `users/get-user.bru`. Content, with keys sorted at every level and 2-space indentation, followed by a newline:

```
{
  "version": 1,
  "createdAt": "2026-12-24T08:00:00.000Z",
  "updatedAt": "2026-12-24T08:00:00.000Z",
  "ignore": ["meta.generatedAt"],
  "schema": { "$": ["object"], "data": ["array"], "data[]": ["object"], "data[].id": ["number"] }
}
```

`createdAt` is kept on update; `updatedAt` changes on each save or update. A file that does not parse as this shape, or whose `version` is not 1, is reported as corrupted.

### D5 Atomic write and failure
The main process writes `<name>.json.<random>.tmp` in the same folder and then renames it over the target. A failure before the rename removes the temp file and leaves the previous baseline unchanged; the IPC call returns an error and the renderer offers a retry. The temp file name ends in `.tmp`, so it is never a request.

### D6 IPC contract
Three handlers, next to `renderer:save-request` in `packages/bruno-electron/src/ipc/collection.js`, each validating the request path with `validatePathIsInsideCollection`:
- `renderer:read-schema-baseline(collectionPath, requestPathname)` returns the parsed document, `null` when there is no file, or rejects with code `CORRUPTED_BASELINE` when the file cannot be read or parsed.
- `renderer:save-schema-baseline(collectionPath, requestPathname, document)` writes atomically (D5) and returns the saved document with its timestamps; `document` holds `ignore` and `schema` only, the main process sets `version`, `createdAt` and `updatedAt`.
- `renderer:delete-schema-baseline(collectionPath, requestPathname)` deletes the file if present.

The renderer calls them through the generic `invoke` in `packages/bruno-electron/src/preload.js`, which needs no change.

### D7 Comparison trigger
A Redux listener middleware in `packages/bruno-app/src/providers/ReduxStore/middlewares/schema-baseline/index.js` handles `responseReceived`, so the three dispatch sites (`actions.js:672, :687, :706`, `AppView/index.js:216`, `CollectionApp/index.js:260`) are covered with one hook. For each action it:
1. Reads the baseline through `renderer:read-schema-baseline`; with no baseline it does nothing, so no status is shown (BA EC-4). A baseline that cannot be read stores `not available` with reason `corrupted`.
2. Returns `not available` (replacing any previous result) when the response is `null`, has `isError`, or has `stream.running`.
3. Returns `not available` when the body is larger than `MAX_RESPONSE_BYTES` (EC-6 message) or is not valid JSON (S3/AC-8 message).
4. Otherwise runs `infer` and `compare` with the ignore list, and stores the result.

### D8 State on the item
The result is stored on the item as `schemaComparison: { status, reason, added, removed, typeChanged, checkedAt }`, where `status` is `matches`, `changed`, `not available` or `not checked`, and `typeChanged` entries carry `{ path, baseline, current }`. The reducer is in `slices/collections/index.js`. Nothing about it is written to disk (BR-7).

### D9 Baseline updates from the UI
Save, update, ignore and delete are thunks in `providers/ReduxStore/slices/collections/schema-baseline-actions.js`. Update and ignore write through D6 and then recompute the result from the current response; update clears the alert to `matches`. Save from a non-2xx response is gated by a confirmation in the UI (BR-5).

### D10 Main-process file hooks
A helper module `packages/bruno-electron/src/utils/schema-baseline.js` exposes `baselinePathFor(collectionPath, requestPathname)`, `moveBaseline(sourceCollection, sourcePathname, targetCollection, targetPathname)`, `deleteBaseline(...)` and `moveBaselinesUnder(...)` for folders. The rename, move, delete, folder move and cross-collection move handlers call it after their file operation succeeds. For a numeric suffix added on a name collision, the handler uses the final target pathname so the baseline follows the file name. Clone of a collection copies the `.schemas` tree as it is. `ipc/yml-migration.js` and `ipc/openapi-sync.js` call the same helper; OpenAPI sync deletion calls `deleteBaseline`.

### D11 Watcher and CLI exclusion
`packages/bruno-electron/src/app/collection-watcher.js` ignores a root `.schemas` path (file or folder) next to the existing `mocks` rule, so it never reaches the tree or exports. `packages/bruno-cli/src/utils/collection.js` `traverse` skips a folder named `.schemas`. ZIP export includes `.schemas/` (decided in the exploration).

### D12 Export gate
`packages/bruno-app/src/utils/schema-baseline/export-check.js` returns the requests whose in-memory `schemaComparison.status` is `changed`. `ShareCollection/index.js` runs it before ZIP, YAML and Postman proceed; a non-empty list shows `SchemaExportWarning`, with cancel, review (opens the request) and continue.

### D13 Interface ownership
The IPC contract in D6 and the document in D4 are owned by the electron track (group 2); the renderer track (groups 1, 4, 5) builds against them as written here. No task of one track waits for a file of the other.

## Risks / Trade-offs
- Polymorphic arrays give noisy alerts → union rules (D3, spec "array items and null follow the union rules") and ignore paths.
- A rename, move or delete path without the helper would orphan a baseline → every handler listed in D10 is a task; the follow tests cover each one.
- Atomic rename over an existing file behaves differently on Windows → the write-failure test covers the rename path; a Windows run is left to CI.
- Comparing large bodies in the renderer → the 10 MB and depth limits (D2) skip work above them.

## Migration Plan
None: new feature, no existing baselines. Existing collections without `.schemas/` behave as before.

## Open Questions
None.
