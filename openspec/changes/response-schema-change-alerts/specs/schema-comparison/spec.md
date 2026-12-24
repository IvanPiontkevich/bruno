## ADDED Requirements

### Requirement: detect added, removed and type-changed paths
The system SHALL compare the structure of a completed JSON response with the request's baseline and SHALL classify each difference, by its full path, as added (present only in the response), removed (present only in the baseline) or type changed (present in both with a different type).

#### Scenario: S3/AC-2 added, removed and type-changed fields are listed
- **WHEN** the request is executed and the response has a new field, lacks a baseline field and has a field whose type changed
- **THEN** the comparison result lists the new field under added, the missing field under removed and the other field under type changed
- **AND** each type-changed entry carries the baseline type and the current type
- **AND** the response pane shows a schema change alert

#### Scenario: EC-5 an edited request is still compared with its baseline
- **WHEN** the request is edited after its baseline was saved and then executed
- **THEN** the completed response is compared with the baseline as it was saved

#### Scenario: S3/AC-2 field order is not a change
- **WHEN** the response has the same paths and types as the baseline in a different object key order
- **THEN** no difference is reported

### Requirement: matches baseline
The system SHALL show that the response matches the baseline, and raise no alert, when the response structure is identical to the baseline, values may differ.

#### Scenario: S3/AC-3 identical structure with different values
- **WHEN** the request is executed and its response has the same structure as the baseline with different values
- **THEN** no alert is shown
- **AND** the schema status shows that the response matches the baseline

### Requirement: ignore paths
The system SHALL exclude an ignored path and all paths nested under it from the comparison, regardless of the type of change, and SHALL accept only exact paths in the notation of the alert.

#### Scenario: S3/AC-4 ignored path is removed from the alert
- **WHEN** the user selects "Ignore this path" for the entry `meta.generatedAt`
- **THEN** the path is added to the request's ignore list
- **AND** the entry disappears from the alert
- **AND** later executions report no change at that path or below it

#### Scenario: S3/AC-4 a manually entered invalid path is refused
- **WHEN** the user enters an ignore path that is not in the alert notation
- **THEN** "Invalid path format." is shown and the path is not added

#### Scenario: S3/AC-4 an ignored path is removed from the ignore list
- **WHEN** the user selects "Remove from ignore list" for an entry of the request's ignore list
- **THEN** the path is removed from the ignore list
- **AND** later executions compare that path again

### Requirement: non-JSON responses are not compared
The system SHALL not compare a response whose body is not valid JSON, SHALL raise no alert for it, and SHALL show an informational message that schema comparison is not available for the response.

#### Scenario: S3/AC-8 non-JSON response on a request with a baseline
- **WHEN** the request has a baseline and the response body is not valid JSON
- **THEN** no schema alert is raised
- **AND** the message "This response could not be parsed as JSON. Schema comparison is not available." is shown

### Requirement: oversized or too deep responses are skipped
The system SHALL skip the comparison of a response larger than the size limit (10 MB) or nested deeper than the maximum depth (32 levels), SHALL raise no alert for it, and SHALL inform the user.

#### Scenario: EC-6 response above the size limit
- **WHEN** the request has a baseline and the response body is larger than 10 MB
- **THEN** the comparison is skipped
- **AND** the user is informed that schema comparison was skipped because the response is too large

#### Scenario: EC-6 response nested deeper than the maximum depth
- **WHEN** the request has a baseline and the JSON response is nested more than 32 levels deep
- **THEN** the comparison is skipped
- **AND** the user is informed that the response is too deeply nested to compare

### Requirement: only completed responses are compared
The system SHALL compare only completed responses. For a cancelled request (no response), a network error, or the start of a streamed response whose data is not complete, the system SHALL NOT compare, SHALL raise no alert, and SHALL set the schema status to "not available", replacing the previous result.

#### Scenario: cancelled request replaces the previous result
- **WHEN** a request with a baseline is cancelled and its response is null
- **THEN** no comparison runs and no alert is raised
- **AND** the schema status becomes "not available", replacing any previous result

#### Scenario: network error replaces the previous result
- **WHEN** a request with a baseline ends with a network error
- **THEN** no comparison runs and no alert is raised
- **AND** the schema status becomes "not available"

#### Scenario: streamed response is not compared before its data is complete
- **WHEN** a streamed response starts and its data is not complete
- **THEN** no comparison runs
- **AND** the schema status becomes "not available"

#### Scenario: request without a baseline shows no schema status
- **WHEN** a request without a baseline is cancelled, ends with a network error or starts streaming
- **THEN** no comparison runs and no schema status is shown

### Requirement: array items and null follow the union rules
The system SHALL compare the items of an array as one item structure built as the union of all item structures; SHALL report a path as type changed only when a new type appears among its items; SHALL NOT report the items of an empty baseline array as added; and SHALL treat a change between a type and null as a type change.

#### Scenario: EC-1 array items with different structures
- **WHEN** the response array items have fields present in only some items
- **THEN** those fields are not reported as removed

#### Scenario: EC-1 empty baseline array
- **WHEN** the baseline array is empty and the response array has items
- **THEN** the items are not reported as added

#### Scenario: EC-2 null in the baseline and a concrete type in the response
- **WHEN** a field is null in the baseline and a string in the response
- **THEN** the field is reported as type changed with baseline type null and current type string

### Requirement: root type change is one change
The system SHALL report a change of the JSON root type (object to array, or the reverse) as one root-level change instead of listing every nested path as removed or added.

#### Scenario: EC-3 root changes from object to array
- **WHEN** the baseline root is an object and the response root is an array
- **THEN** the comparison result contains one root-level type change
- **AND** no nested path is listed as removed

### Requirement: a comparison never blocks a request
The system SHALL run inference and comparison after the response is stored, SHALL NOT delay the request or the display of its response for them, and SHALL NOT fail the request when they fail.

#### Scenario: a failure in inference does not stop the response
- **WHEN** inference or comparison throws an error for a completed response
- **THEN** the request is shown as completed with its response
- **AND** the schema status of the request is "not available"

### Requirement: comparison results live for the session
The system SHALL keep the latest comparison result of each request in memory only, SHALL NOT persist it, and SHALL treat requests as not checked after an app restart until they are executed again.

#### Scenario: restart clears comparison results
- **WHEN** the app is restarted after a request was compared
- **THEN** the request has no comparison result and is not listed in any pre-export warning until it is executed again
- **NOTE** an application restart is checked by hand in the test flow (see proposal.md, Test Scope, "Left to the test flow"); the unit test covers only a fresh in-memory store
