## ADDED Requirements

### Requirement: baselines are stored in .schemas and are not requests
The system SHALL store each baseline as one file under a `.schemas/` folder at the collection root that mirrors the request path without the request extension, written atomically from the Electron main process with sorted keys; the collection watcher, the CLI and the tree SHALL not treat `.schemas/` files or the folder as requests or folders.

#### Scenario: S3/AC-9 baseline file is not shown as a request
- **WHEN** a baseline file exists under `.schemas/`
- **THEN** the watcher does not add it as a request and does not add the `.schemas` folder to the sidebar tree
- **AND** the collection loads normally

#### Scenario: a baseline without a matching request does not break loading
- **WHEN** a baseline file exists for a request that no longer exists
- **THEN** the collection loads without error and the file is ignored

### Requirement: baseline follows the request
The system SHALL rename, move or delete the baseline of a request together with the request on rename, move within the collection, folder move, delete of a request or folder, `.bru` to `.yml` migration, and deletion of a request by OpenAPI sync.

#### Scenario: S3/AC-9 renamed request keeps its baseline
- **WHEN** the user renames a request that has a baseline
- **THEN** its baseline file is renamed to the new name and the baseline still applies

#### Scenario: S3/AC-9 deleted request removes its baseline
- **WHEN** the user deletes a request, or a folder that contains it, that has a baseline
- **THEN** its baseline file is deleted and no orphan remains

#### Scenario: S3/AC-9 migration keeps the baseline next to the request
- **WHEN** a request is migrated from `.bru` to `.yml` and has a baseline
- **THEN** the baseline file stays at the same path and still applies

#### Scenario: S3/AC-9 OpenAPI sync deletion removes the baseline
- **WHEN** OpenAPI sync deletes a request that has a baseline
- **THEN** the baseline file is deleted with it

### Requirement: baseline moves with the request to another collection
The system SHALL move the baseline to the target collection's `.schemas/` folder when a request or folder is moved to another collection, and SHALL follow the final file name, including a numeric suffix added on a name collision.

#### Scenario: moving a request to another collection
- **WHEN** a request with a baseline is moved to another collection by move-item or move-item-cross-format
- **THEN** its baseline is written to the target collection's `.schemas/` folder and removed from the source
- **AND** the baseline file name matches the final request file name

#### Scenario: name collision adds a numeric suffix
- **WHEN** the moved request gets a numeric suffix because the target already has a request with that name
- **THEN** the baseline file gets the same suffix

### Requirement: ZIP export includes the baselines
The system SHALL include the `.schemas/` baseline files of a collection in its ZIP export, so the exported collection carries its baselines.

#### Scenario: ZIP export includes the baselines
- **WHEN** the user exports a collection with baselines as ZIP
- **THEN** the archive contains the `.schemas/` baseline files of that collection

### Requirement: a cloned or pasted request starts without a baseline
The system SHALL copy baselines when a collection is cloned, and SHALL NOT copy a baseline when a request or folder is cloned or pasted, so the new item starts without a baseline.

#### Scenario: cloning a collection copies baselines
- **WHEN** the user clones a collection that has baselines
- **THEN** the clone has the same baseline files under its `.schemas/` folder

#### Scenario: pasting a request starts without a baseline
- **WHEN** the user copies and pastes a request that has a baseline
- **THEN** the pasted request has no baseline
