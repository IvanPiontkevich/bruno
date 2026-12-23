# request-history-compare Specification

## Purpose
Users of the request History cannot compare two executions of a request. To find what changed (a query parameter, a JSON field, a status code, a header), they open each run, copy the data into an external diff tool and compare by eye. This is slow, error-prone for large JSON, and sends sensitive data to third-party tools. 

## Requirements

### Requirement: selection and Compare Runs enablement
The request History SHALL let the user select HTTP runs with checkboxes or Ctrl/Cmd+click, and SHALL show the selected state of each run. The Compare Runs action SHALL be enabled only when exactly two HTTP runs are selected, in the Timeline toolbar and in the row context menu. In every other case it SHALL be disabled with the tooltip "Select exactly two runs to compare". A third selection SHALL be blocked with a notice.

#### Scenario: S1/AC-1 Compare Runs is enabled for exactly two runs
- **WHEN** the user has two HTTP runs of the same request selected
- **THEN** the Compare Runs action is enabled in the toolbar and in the row context menu

#### Scenario: S1/AC-1 Compare Runs is disabled for one or three selections
- **WHEN** the user has one run selected, or tries to select a third run
- **THEN** the Compare Runs action is disabled with the tooltip "Select exactly two runs to compare", and a third selection is blocked with a notice

#### Scenario: S1/AC-1 two runs of different requests are blocked
- **WHEN** the user selects two runs that belong to different requests or endpoints
- **THEN** the Compare Runs action stays disabled and a notice says that only runs of the same request can be compared

#### Scenario: S1/AC-1 Compare with opens a diff for a chosen run
- **WHEN** the user chooses Compare with... on a run and picks another run of the same request
- **THEN** the Diff view opens directly for those two runs

### Requirement: display controls, A/B labels and swap
The Diff view SHALL show the body side-by-side or inline, with "Show only changes", "Ignore whitespace" and Next and Previous change navigation by keyboard. The two runs SHALL be labelled A (older) and B (newer), and an A/B swap SHALL exchange the two sides. No shortcut opens the Diff view or runs Compare Runs in this release.

#### Scenario: display mode and filters
- **WHEN** the user switches between side-by-side and inline, or turns on "Show only changes"
- **THEN** the body diff shows the chosen layout with only the changed rows when the filter is on

#### Scenario: A/B swap
- **WHEN** the user swaps A and B
- **THEN** the two sides exchange their positions and the summary counts stay the same

### Requirement: request and response differences in the Diff view
The Diff view SHALL open as a modal with a summary of changes per section, or "No differences found". The Request section SHALL show differences in method, URL, query parameters, headers and body; the Response section in status code, headers, body, response time and size. Query parameters are compared as an ordered list. The URL row compares the URL without its query string, so each change is counted once.

#### Scenario: S1/AC-2 changed query parameter and JSON field are highlighted
- **GIVEN** two runs of the same request, where one query parameter and one JSON response field value differ
- **WHEN** the user opens the Diff view
- **THEN** the changed query parameter is highlighted in the Request section, the changed JSON field is highlighted with its path in the Response section, and the summary shows the correct number of changes

#### Scenario: S1/AC-2 metadata delta is shown
- **WHEN** the two runs have different response times or sizes
- **THEN** the Response section shows both values and the delta between them

#### Scenario: S1/AC-2 identical runs show no differences
- **WHEN** the two runs have no differences in any section
- **THEN** the summary shows "No differences found" and both runs can still be inspected

#### Scenario: S1/AC-2 changed query parameter is counted once
- **GIVEN** two runs of the same URL where only one query parameter value differs
- **WHEN** the user opens the Diff view
- **THEN** the Request section counts one change, in the query parameters, and the URL row is not marked as changed

#### Scenario: BR-4 header names match case-insensitively, values do not
- **GIVEN** two runs whose headers differ only in the case of a name (`Content-Type` and `content-type`) or only in the case of a value
- **WHEN** the user compares them
- **THEN** a name that differs only in case is not a change, and a value that differs only in case is a change

#### Scenario: repeated query parameter
- **GIVEN** one run with the query parameters `tag=a&tag=b` and the other with `tag=b&tag=a`
- **WHEN** the user compares the Request section
- **THEN** the two occurrences of `tag` are compared in order and each changed occurrence is highlighted

### Requirement: JSON structural comparison
JSON request bodies and JSON response bodies of up to 5 MB SHALL both be compared structurally (FR-3). Object key order SHALL be ignored, and array element order SHALL be significant. Each change SHALL be reported with its JSON path, such as `$.data.items[2].price`. XML, HTML and plain text bodies SHALL be compared with a line-based text diff, and binary or unsupported content SHALL show only "identical" or "differs" with its size and hash.

#### Scenario: S1/AC-3 key order does not cause a difference
- **GIVEN** two runs whose JSON responses hold the same data with a different key order
- **WHEN** the user compares them
- **THEN** the Response body shows "No differences found"

#### Scenario: S1/AC-3 array order is significant
- **GIVEN** two runs whose JSON arrays hold the same elements in a different order
- **WHEN** the user compares them
- **THEN** each moved element is reported with its array path

#### Scenario: S1/AC-3 JSON request body is compared structurally
- **GIVEN** two runs whose JSON request bodies differ only in key order and in one nested value
- **WHEN** the user compares them
- **THEN** the key order is not reported, and the nested value is reported with its JSON path in the Request section

#### Scenario: Body types that are not JSON
- **WHEN** a body is XML, HTML or plain text, or is binary
- **THEN** text bodies show a line-based diff, and binary bodies show "identical" or "differs" with size and hash and no content diff

#### Scenario: EC-2 JSON in one run and HTML in the other
- **GIVEN** run A returns a JSON body and run B returns an HTML body
- **WHEN** the user compares them
- **THEN** the bodies are shown as a line-based text diff, and the Content-Type header change is highlighted in the Response section

### Requirement: sensitive values masked in the diff
Sensitive values SHALL be masked before any value is rendered in the Diff view. Change status SHALL be computed on the raw values of both runs; masking applies only to the values shown. A masked value that differs between the two runs SHALL be marked as changed without revealing either value. The name rules SHALL be the same rules the AI context uses, shared from the browser-safe package.

#### Scenario: S1/AC-4 Authorization header change is marked without values
- **GIVEN** two runs with different Authorization header values
- **WHEN** the user compares them
- **THEN** the Authorization header is marked as changed, and neither value is shown

### Requirement: secret values and body keys masked in the diff
Body keys that match the sensitive name rules SHALL be masked in JSON, form and text-diff bodies, wherever their values appear. The value of an enabled secret environment variable, global or collection, SHALL be masked wherever it occurs in the diff. An empty value, or a secret shorter than 4 characters after trimming, SHALL NOT be value-masked; name rules still apply.

#### Scenario: S1/AC-4 sensitive JSON key in a body is masked
- **GIVEN** two runs whose JSON responses hold different `access_token` values
- **WHEN** the user compares them
- **THEN** the `access_token` field is marked as changed at its JSON path, and neither token value is shown

#### Scenario: S1/AC-4 secret variable value is masked in a body
- **GIVEN** a run whose response body contains the current value of an enabled secret environment variable, collection or global
- **WHEN** the Diff view renders the body
- **THEN** that value is shown masked

#### Scenario: S1/AC-4 sensitive query parameter is masked in the URL
- **GIVEN** a run whose URL holds a sensitive query parameter such as `api_key`
- **WHEN** the Diff view renders the URL and the query parameters
- **THEN** the parameter value is shown masked

#### Scenario: S1/AC-4 empty or very short secret value is not value-masked
- **GIVEN** an enabled secret variable whose value is empty or has fewer than 4 characters
- **WHEN** the Diff view renders a body that contains that text
- **THEN** the text is not masked by value, and the name rules still apply

#### Scenario: S1/AC-4 password in a form-urlencoded body is masked
- **GIVEN** two runs whose form-urlencoded request bodies hold different `password` values
- **WHEN** the user compares them
- **THEN** the `password` field is marked as changed by name, and neither value is shown

#### Scenario: S1/AC-4 client_secret in a multipart body is masked
- **GIVEN** a multipart/form-data request body with a `client_secret` part
- **WHEN** the Diff view renders the body
- **THEN** the part's value is shown masked, and its change status is still computed on the raw values

#### Scenario: S1/AC-4 access_token in a JSON body above 5 MB is masked in the text diff
- **GIVEN** two JSON response bodies above 5 MB that hold different `access_token` values
- **WHEN** the user compares them
- **THEN** the truncated line-based text diff shows the `access_token` lines masked, and neither token value is shown

#### Scenario: S1/AC-4 access_token in invalid JSON is masked in the text fallback
- **GIVEN** a body declared as JSON that cannot be parsed and holds an `access_token` value
- **WHEN** the body falls back to a text diff
- **THEN** the `access_token` value is shown masked in that text diff

#### Scenario: S1/AC-4 access_token in JSON against HTML (EC-2) is masked in the text diff
- **GIVEN** run A returns a JSON body with an `access_token` value and run B returns an HTML body
- **WHEN** the user compares them
- **THEN** the text diff shows the `access_token` value masked on both sides, and the Content-Type change is highlighted

### Requirement: failed and empty runs in the diff
When one of the two runs failed before a response arrived (timeout, network error, cancelled), the request diff SHALL be shown normally, and the Response section SHALL show the error details of the failed run next to the response of the other run. A run without a request key SHALL remain selectable through its item and timestamp.

#### Scenario: S1/AC-5 failed run beside a successful run
- **GIVEN** one run that failed with a timeout and one successful run
- **WHEN** the user compares them
- **THEN** the request diff is shown, and the Response section shows the error details of the failed run next to the response of the successful run

#### Scenario: S1/AC-5 cancelled run is selectable
- **GIVEN** a run that was cancelled before its request was sent
- **WHEN** the user selects it and another run of the same request
- **THEN** the Compare Runs action is enabled and the comparison opens

### Requirement: large payloads in the diff
A full structural or text body diff SHALL be computed for bodies up to 5 MB, off the main thread, with a progress indicator while it runs, and the UI SHALL stay responsive. Above 5 MB only a truncated line-based text diff SHALL be shown, whatever the content type, with a warning that names the limit, because a truncated JSON body cannot be parsed and so is never compared structurally.

#### Scenario: S1/AC-6 progress indicator while a 5 MB body is diffed
- **GIVEN** two runs whose response bodies are about 5 MB each
- **WHEN** the user compares them
- **THEN** a progress indicator is shown while the diff is computed, and the rest of the application stays responsive

#### Scenario: S1/AC-6 body above 5 MB is truncated with a warning
- **GIVEN** a JSON response body larger than 5 MB
- **WHEN** the user compares it
- **THEN** only the first part of a line-based text diff is shown, with a warning that the response is too large to compare in full, and no structural JSON diff is attempted

### Requirement: local and read-only comparison
The comparison SHALL be computed locally in the application. No history data SHALL be sent to any service, no diff result SHALL be stored, and the Diff view SHALL NOT change, delete or re-run any history entry.

#### Scenario: Diff is read-only
- **WHEN** the user works in the Diff view
- **THEN** no history entry is changed, deleted or re-run, and no request leaves the application

### Requirement: diff errors fall back without losing data
If a structural JSON diff fails, or a body is not valid JSON although declared as JSON, the body SHALL fall back to a text diff with a non-blocking notice. If the entry of a selected run was deleted while the Diff view is open, the view SHALL stay usable and show "One of the selected runs is no longer available". A diff error SHALL NOT change history data, and error logs SHALL carry size and content type only, never body content.

#### Scenario: invalid JSON falls back to text
- **GIVEN** a body declared as JSON that cannot be parsed
- **WHEN** the body is compared
- **THEN** a text diff is shown for it with a non-blocking notice

#### Scenario: deleted run while the Diff view is open
- **WHEN** one of the compared entries is deleted while the Diff view is open
- **THEN** the view stays usable and shows "One of the selected runs is no longer available"
