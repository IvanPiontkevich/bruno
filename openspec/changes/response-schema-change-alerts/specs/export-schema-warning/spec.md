## ADDED Requirements

### Requirement: warn before export
The system SHALL, before any ShareCollection export (ZIP, OpenCollection YAML or Postman) completes, list the requests with a baseline whose latest comparison in the current session is a mismatch, and SHALL offer cancel, review of a listed request, and continue.

#### Scenario: S3/AC-6 export with a mismatched request
- **WHEN** a request with a baseline has a changed comparison result in this session and the user starts a ZIP, YAML or Postman export
- **THEN** a warning lists that request
- **AND** the user can cancel, review the request, or continue the export

#### Scenario: S3/AC-6 warning does not block the export
- **WHEN** the user chooses continue in the warning
- **THEN** the export completes

### Requirement: no warning without mismatches
The system SHALL NOT show the pre-export warning when no request with a baseline has a mismatch in the current session.

#### Scenario: S3/AC-7 export with no mismatches
- **WHEN** no request has a mismatched comparison result in this session and the user exports the collection
- **THEN** the export proceeds without a schema warning
