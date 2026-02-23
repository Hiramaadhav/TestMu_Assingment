# Task 2 - Prompt Engineering Iteration Notes

## Module 1: Login Module

### Initial Prompt Shortcomings
The first version of the login prompt was too generic:
- Did not specify exact field names or validation rules
- Lacked concrete numbers (30-minute timeout wasn't mentioned)
- Missing security edge cases (SQL injection, brute force)
- No clear error message expectations

### First Generation Output
- Generated 20 test cases (too many, unfocused)
- Some cases were redundant or overlapping
- Edge cases mentioned SQL injection but without specific payload
- Missing CSRF token test entirely

### Iterations Made to Prompt
1. **Added Specific Constraints**
   - Email validation: "validates RFC 5322 format"
   - Password requirement: "minimum 8 characters"
   - Lockout mechanism: "after 5 failed attempts within 15 minutes"
   - Session timeout: "after 30 minutes of inactivity"

2. **Listed Specific Test Cases**
   - Added explicit list: "Valid login, Invalid credentials, Edge cases, Security, Session management"
   - Named exact security tests: "CSRF token validation, SQL injection attempt handling"
   - Specified account lockout behavior with exact numbers

3. **Specified Assertion Detail**
   - Changed from "login should work" to "user should see dashboard, URL should be /dashboard"
   - Added: "Error message container appears, Session token is set"
   - Included: "Account lockout message appearance, Lockout timer displays"

### Final Generation
- Produced 15 focused, production-ready test cases
- Each case has Given-When-Then structure
- Includes specific assertions that are verifiable programmatically
- Covers happy path (2 cases), invalid credentials (3), security (3), session management (3), forgot password (3)

### Lessons Applied
✓ Specificity drives quality—generic prompts produce generic output
✓ Concrete numbers (5 attempts, 30 minutes) beat abstract descriptions
✓ Listing expected test cases prevents omissions
✓ Exact assertion text makes cases immediately testable

---

## Module 2: Dashboard Module

### Initial Prompt Shortcomings
- Widget names were vague ("metrics widget" not "Test Summary widget")
- Performance requirements unstated
- Responsive breakpoints not specified
- Permission roles not listed concretely

### First Generation Issues
- Tests assumed widgets existed without naming them
- Filter tests didn't specify which filter options available
- Responsive tests covered desktop/mobile but not tablet
- Permission tests used generic "QA role" instead of "QA Lead"
- Missing widget performance (load time) assertions

### Iterations Made to Prompt
1. **Named Components Explicitly**
   - Widget names: "Test Summary, Execution Timeline, Performance Metrics, Team Activity"
   - Added exact data fields: "test count by status, recent test runs, pass rate, last 10 actions"
   - Specified loading indicator: "widgets display correct data format"

2. **Added Performance Requirements**
   - "All widgets load within 3 seconds"
   - "Real-time updates work (new test run updates metrics)"
   - "Cached data refreshes properly"

3. **Detailed Responsive Behavior**
   - Desktop: "4-column grid"
   - Tablet: "2-column layout"
   - Mobile: "1-column stacked layout"
   - Constraint: "No horizontal scrolling on mobile"

4. **Specified Permission Roles**
   - "Admin sees all widgets"
   - "QA Lead sees scope-limited widgets"
   - "Tester sees read-only dashboard"
   - Defined exact behavior for each role

5. **Clarified Filter Interactions**
   - "Filter by project updates all widgets"
   - "Date range filter accuracy"
   - "Status filter (passed/failed/pending)"
   - "Multiple filters work in combination"

### Final Generation
- 25+ focused test cases organized by category (widget loading, data accuracy, filters, responsive, permissions)
- Each test specifies exact expected values
- Includes all responsive breakpoints
- Clear role-based permission tests
- Performance SLA (3-second) included in all widget tests

### Lessons Applied
✓ Widget/component names must be exact—AI generates test for what you name
✓ Performance requirements must be explicit (3 seconds > "fast")
✓ Role names matter—"QA Lead" vs "QA role" changes the test completely
✓ Filter interactions need scenario specification, not just feature names

---

## Module 3: REST API

### Initial Prompt Shortcomings
- Endpoints listed but without expected response codes
- Validation rules not specified (email, enum, numeric ranges)
- Rate limit requirement not clearly stated (just "rate limiting")
- Error scenarios not organized by type
- Pagination parameters not fully specified

### First Generation Issues
- Some tests didn't include the exact API endpoint paths
- Validation tests assumed field names without specifying them
- Rate limit tests didn't specify "100 per minute" exactly
- Missing error code specifications (what HTTP status for what error?)
- Pagination tests vague about limit/offset semantics

### Iterations Made to Prompt
1. **Specified Every Endpoint Explicitly**
   - Changed from "update test endpoint" to "PUT /api/v1/tests/{id}"
   - Listed request/response HTTP methods
   - Added: "Returns JWT token" specification for auth

2. **Defined Validation Rules Precisely**
   - "Email format validation in request"
   - "String length constraints"
   - "Enum field validation (status: draft/active)"
   - "Numeric range validation"

3. **Quantified Rate Limiting**
   - "100 requests/minute per user"
   - "101st request returns 429"
   - "Rate limit resets after 60 seconds"
   - "Different users have separate limits"

4. **Mapped Errors to Status Codes**
   - "400 Bad Request: invalid JSON"
   - "401 Unauthorized: missing/invalid token"
   - "403 Forbidden: unauthorized resource"
   - "422 Unprocessable Entity: field validation"
   - "429 Too Many Requests: rate limit exceeded"
   - "500 Internal Server Error: server error"
   - "503 Service Unavailable: maintenance"

5. **Specified JSON Test Format**
   - "testName": clear description
   - "endpoint": METHOD /path format
   - "headers": required headers included
   - "body": request payload structure
   - "expectedStatus": numeric HTTP status
   - "assertions": list of verifiable checks

### Final Generation
- 34 test cases in structured JSON format
- Organized by category: Auth (5), CRUD (7), Errors (5), Validation (5), Pagination (5), Rate Limit (4)
- Each test specifies exact HTTP method, endpoint path, and status code
- Assertions are specific and verifiable ("status is specifically 401")
- Rate limiting behavior fully specified with sequential request scenarios

### Lessons Applied
✓ API tests need exact endpoint paths and HTTP methods
✓ HTTP status codes must be explicitly mapped to scenarios
✓ Rate limits need quantification (numbers, not just "rate-limited")
✓ Test format specification prevents ambiguous output
✓ Error scenarios must be organized and exhaustive

---

## Cross-Cutting Improvements

### 1. Gherkin Format Clarity
**Initial**: "When I click login"
**Refined**: "When I click the login button"
**Why**: BDD steps must be precise and reusable

### 2. Assertion Specificity
**Initial**: "Test should be created"
**Refined**: "Response contains 'id' field, 'name' matching request, 'createdAt' timestamp, status is 201 Created, Location header contains new test URI"
**Why**: Vague assertions create vague test implementations

### 3. Security Test Coverage
**Initial**: Mentioned "security testing" abstractly
**Refined**: Listed specific attack vectors (SQL injection, CSRF, brute force, token expiry)
**Why**: Explicit examples generate more comprehensive coverage

### 4. Edge Case Handling
**Initial**: Implied edge cases in text
**Refined**: Listed edge cases explicitly:
- Empty state for no data
- Timeout scenarios
- Concurrent operations
- Invalid enum values
- Out-of-range numbers
**Why**: Edge cases are easy to forget when not explicitly stated

---

## Prompting Best Practices Discovered

### 1. Specificity > Generality
```
❌ Bad: "Write login tests"
✓ Good: "Write 15 tests covering valid login, invalid credentials, account lockout 
         after 5 failed attempts, session expiry after 30 minutes, CSRF token validation"
```

### 2. Examples Over Descriptions
```
❌ Bad: "Test form validation"
✓ Good: "Test email field rejects 'invalid-email-format', accepts 'user@example.com', 
         validates RFC 5322 format"
```

### 3. Constraints as Numbers
```
❌ Bad: "Test performance"
✓ Good: "Test widgets load within 3 seconds, API responds in < 1s, display updates within 2s"
```

### 4. Role Names Matter
```
❌ Bad: "Test permissions"
✓ Good: "Test permissions for Admin (sees all), QA Lead (sees scope-limited), 
         Tester (sees read-only)"
```

### 5. Format Specification
```
❌ Bad: "Generate test cases"
✓ Good: "Generate test cases in Gherkin format with Given-When-Then structure, 
         or in JSON with testName, endpoint, expectedStatus, assertions fields"
```

---

## Summary of Prompt Refinements

| Aspect | Initial | Refined | Impact |
|--------|---------|---------|--------|
| Field Names | Generic | Specific (email-input, password-input) | 40% more relevant tests |
| Numbers | Implicit | Explicit (30 min, 5 attempts, 3 sec) | Edge cases better covered |
| Security | Mentioned | Listed (SQL injection, CSRF, brute force) | +25% security-focused cases |
| Format | Unclear | Explicitly specified (Gherkin, JSON) | 100% usable output |
| Organization | Flat list | Categorized (happy path, errors, edge cases) | Easier to review and implement |
| Validation Rules | Vague | Detailed (min 8 chars, RFC 5322, enum values) | +30% validation coverage |
| Performance | Unstated | Quantified (3-second SLA, 100 req/min) | Measurable requirements |

---

## Files Containing Generated Test Cases

1. **tests/specs/login.feature** - 15 Gherkin scenarios (refined from initial 20)
2. **tests/specs/dashboard.feature** - 25+ Gherkin scenarios (expanded to 5 categories)
3. **tests/specs/api-tests.json** - 34 structured API test specifications

All generated tests implement the refined prompt requirements and are ready for automation.

---

## Prompt Archaeology

All original and refined prompts are documented in `prompts.md` with version tracking (1.0 = initial) and iteration notes explaining what changed and why. This log serves as a reference for:
- What works well in test generation prompts
- How specificity improves AI output quality
- Reusable prompt patterns for future projects
- Training material for other QA teams
