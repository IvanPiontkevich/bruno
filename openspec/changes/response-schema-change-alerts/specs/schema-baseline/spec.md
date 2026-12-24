## ADDED Requirements

### Requirement: save baseline
The system SHALL save, from the response pane of a request with a parseable JSON response, the structure of that response (paths, JSON types, nullability and array item structure, never values) as the request's single baseline, and SHALL confirm the save to the user.

#### Scenario: S3/AC-1 saving a baseline from a valid JSON response
- **WHEN** the user has executed a request that returned a valid JSON body and selects "Save as schema baseline"
- **THEN** the response structure is written to the request's baseline file without any response values
- **AND** a confirmation is shown to the user

#### Scenario: S3/AC-1 saving from a non-JSON response is refused
- **WHEN** the user selects "Save as schema baseline" on a response that is not valid JSON
- **THEN** the message "Schema baseline can only be saved for JSON responses." is shown
- **AND** no baseline file is written

#### Scenario: S3/AC-1 replacing an existing baseline asks first
- **WHEN** the request already has a baseline and the user saves a new one
- **THEN** the system asks for confirmation before the existing baseline is replaced (BR-1)

### Requirement: update and delete baseline
The system SHALL replace a baseline with the structure of the current response ("Update baseline") and SHALL delete a baseline ("Delete baseline"), and both actions SHALL require confirmation.

#### Scenario: S3/AC-5 updating the baseline clears the alert
- **WHEN** the request has a schema change alert and the user selects "Update baseline" and confirms
- **THEN** the baseline is replaced with the current response structure
- **AND** the comparison result of the request is cleared to matches baseline

#### Scenario: S3/AC-5 update without confirmation changes nothing
- **WHEN** the user selects "Update baseline" and cancels the confirmation
- **THEN** the baseline file and the alert stay unchanged

#### Scenario: S3/AC-5 deleting the baseline needs confirmation
- **WHEN** the user selects "Delete baseline" and confirms
- **THEN** the baseline file is deleted and the request is no longer compared

### Requirement: saving from a non-2xx response needs confirmation
The system SHALL allow a baseline to be saved from a non-2xx response only after the user explicitly confirms that the error response is the expected structure.

#### Scenario: saving from an error response asks for confirmation
- **WHEN** the user selects "Save as schema baseline" on a response with a status outside 2xx
- **THEN** a confirmation is shown before anything is written
- **AND** the baseline is written only if the user confirms

#### Scenario: saving from a 2xx response needs no extra confirmation
- **WHEN** the user selects "Save as schema baseline" on a 2xx JSON response
- **THEN** the baseline is saved without the non-2xx confirmation

### Requirement: view the saved baseline
The system SHALL let the user view the saved baseline of a request, listing each path with its recorded type or types and whether it is nullable, from the request's Schema section.

#### Scenario: viewing a saved baseline
- **WHEN** the user opens the Schema section of a request that has a baseline
- **THEN** every recorded path is listed with its types
- **AND** no response values are shown, because none are stored

### Requirement: corrupted baseline is reported and can be re-saved
The system SHALL, when a baseline file is corrupted or cannot be read, show an error, skip the comparison for that request, and offer to delete the baseline and save it again.

#### Scenario: corrupted baseline file
- **WHEN** the baseline file of a request cannot be parsed or read
- **THEN** an error is shown for that request
- **AND** the comparison for that request is skipped without raising a change alert
- **AND** the user is offered to delete the baseline and save it again

### Requirement: a failed write keeps the previous baseline
The system SHALL, when writing a baseline fails, leave the previous baseline file unchanged and let the user retry the save.

#### Scenario: write failure during save
- **WHEN** writing the new baseline fails
- **THEN** the previous baseline file is unchanged
- **AND** an error is shown with a retry action

### Requirement: baseline records its creation and last update
The system SHALL record in each baseline the time it was created and the time it was last updated, and SHALL keep the creation time when the baseline is updated.

#### Scenario: timestamps on save and update
- **WHEN** a baseline is saved for the first time
- **THEN** its creation and update times are both recorded
- **AND** when the baseline is later updated, only the update time changes
