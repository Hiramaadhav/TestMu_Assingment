# Test Generation Prompts - TestMu AI Platform

## Overview
This document contains every prompt used to generate test cases for the TestMu platform. Each prompt was engineered to produce high-quality, production-ready test specifications.

---

## Prompt 1: Login Module Test Cases

**Context:** TestMu is a web-based test management platform. The Login module handles user authentication with email/password credentials.

**Prompt:**
```
You are a senior QA automation engineer designing comprehensive test coverage for a web application's login module. 

The login module has:
- Email input field (validates RFC 5322 format)
- Password input field (minimum 8 characters)
- "Remember Me" checkbox
- Login button
- Forgot Password link
- Error message container
- Session timeout after 30 minutes of inactivity
- Account lockout after 5 failed attempts within 15 minutes

Your task: Generate 12-15 test cases in Gherkin format. Each test case should:
1. Have a clear, descriptive title (Scenario name)
2. Use Given-When-Then structure
3. Cover: valid login, invalid credentials, edge cases, security, session management
4. Include specific assertions that are verifiable
5. Account for error messages, redirects, and state changes

Include these test cases:
- Valid login with correct credentials
- Valid login followed by dashboard redirection
- Invalid email format rejection
- Invalid password (too short)
- Non-existent user attempt
- Correct email, wrong password
- Account lockout after 5 failed attempts
- Lockout error message appearance
- Session expiry after 30 minutes
- "Remember Me" functionality persistence
- Forgot Password link behavior
- CSRF token validation on login form
- SQL injection attempt handling
- Special characters in password handling

Generate ONLY Gherkin syntax. No explanations, just the feature file content.
```

**Prompt Version:** 1.0 (Initial)

---

## Prompt 2: Dashboard Module Test Cases

**Context:** The Dashboard is the main user interface after login, displaying widgets for test management metrics.

**Prompt:**
```
You are a senior QA engineer writing test cases for a test management dashboard application.

The Dashboard has these components:
- Header with user profile, notifications, logout
- Sidebar navigation (Tests, Runs, Reports, Settings)
- Main content area with draggable widgets:
  * Test Summary widget (test count by status)
  * Execution Timeline widget (recent test runs)
  * Performance Metrics widget (pass rate, execution time)
  * Team Activity widget (last 10 actions)
- Filter bar (by project, date range, status)
- Sort options (by name, date, performance)
- Responsive design (desktop, tablet, mobile)
- Permission-based widget visibility

Generate 15-18 test cases in Gherkin format covering:
1. Widget Loading Tests
   - All widgets load within 3 seconds
   - Widgets display correct data format
   - Empty state handling (no test data)

2. Data Accuracy Tests
   - Widget values match database records
   - Real-time updates work (new test run updates metrics)
   - Cached data refreshes properly

3. Filter and Sort Tests
   - Filter by project updates all widgets
   - Date range filter accuracy
   - Status filter (passed/failed/pending)
   - Sort order persists in session

4. Responsive Layout Tests
   - Desktop: 4-column grid
   - Tablet: 2-column layout
   - Mobile: 1-column stacked layout
   - No horizontal scrolling on mobile

5. Permission Tests
   - Admin sees all widgets
   - QA Lead sees scope-limited widgets
   - Tester sees read-only dashboard
   - Unauthorized user redirected to login

Format: Pure Gherkin syntax only. No explanations.
```

**Prompt Version:** 1.0 (Initial)

---

## Prompt 3: REST API Module Test Cases

**Context:** TestMu exposes a REST API for test execution, reporting, and data management.

**Prompt:**
```
You are a senior API test engineer. Design comprehensive API test cases for the TestMu REST API.

Endpoints to cover:
- POST /api/v1/auth/login (returns JWT token)
- GET /api/v1/tests (list tests with pagination)
- POST /api/v1/tests (create new test)
- GET /api/v1/tests/{id} (retrieve single test)
- PUT /api/v1/tests/{id} (update test)
- DELETE /api/v1/tests/{id} (delete test)
- POST /api/v1/runs (execute test run)
- GET /api/v1/runs/{id}/results (get run results)

API Specifications:
- Authentication: Bearer token (JWT)
- Token expiry: 1 hour
- Rate limiting: 100 requests/minute per user
- Error codes: 4xx (client), 5xx (server)
- Content-Type: application/json
- Pagination: offset/limit parameters
- Schema validation: All endpoints validate request bodies

Generate 20-25 test cases covering:

1. Authentication Tests
   - Valid token acceptance
   - Expired token rejection
   - Missing Authorization header (401)
   - Invalid token format rejection
   - Token refresh workflow

2. CRUD Operation Tests
   - Create test with valid payload
   - Create test with missing required field (400)
   - Create test with invalid data type (422)
   - Retrieve nonexistent resource (404)
   - Update test partial fields
   - Delete test then verify (404) on retrieval
   - Concurrency: two users modifying same test

3. Error Handling Tests
   - 400 Bad Request with invalid JSON
   - 403 Forbidden for unauthorized resource
   - 429 Too Many Requests (rate limit exceeded)
   - 500 Server Error with detailed error message
   - 503 Service Unavailable handling

4. Data Validation Tests
   - Email format validation in request
   - String length constraints
   - Enum field validation (status: draft/active)
   - Numeric range validation
   - Required vs optional fields

5. Pagination Tests
   - Default pagination (limit=20)
   - Custom limit parameter
   - Offset parameter working correctly
   - Total count in response header
   - Empty result set handling

6. Rate Limiting Tests
   - 100 successful requests within 60 seconds
   - 101st request returns 429
   - Rate limit resets after 60 seconds
   - Different users have separate limits

Generate test cases in JSON format (structured test data), not Gherkin. Each test should have:
- "testName": "description"
- "endpoint": "HTTP_METHOD /path"
- "headers": { required headers }
- "body": { request payload }
- "expectedStatus": number
- "assertions": [ list of assertions ]

No explanations, only JSON output.
```

**Prompt Version:** 1.0 (Initial)

---

## Notes on Prompt Iterations

### What Worked Well
- Specific context (module description, field names, constraints)
- Clear structure (Given-When-Then for BDD, JSON for API)
- Coverage areas explicitly listed (security, edge cases, happy path)
- Constraint details (field validation rules, timeouts, limits)

### What Needed Refinement
- Most prompts generated 80-90% usable test cases on first attempt
- Some edge cases (CSRF tokens, concurrency) required clarification
- API rate limiting test detail required follow-up specification

### Key Improvements Made
1. Added specific field names and system behavior (30-minute timeout, 5-attempt lockout)
2. Included exact error scenarios with HTTP status codes
3. Specified output format explicitly (Gherkin vs JSON) to avoid ambiguity
4. Listed all required assertions per test case
5. Separated happy path from edge cases for better clarity

---

## Prompt Engineering Best Practices Applied

1. **Context First**: Included system architecture and module responsibilities
2. **Specificity**: Named actual fields, constraints, and business rules
3. **Structure**: Organized test cases by category (happy path, errors, security)
4. **Output Format**: Explicitly stated expected format (Gherkin, JSON, specific schema)
5. **Edge Cases**: Called out security concerns (SQL injection, CSRF, rate limiting)
6. **Verifiability**: Included assertions that can be checked programmatically
7. **Constraints**: Specified time limits, data ranges, and field validations

