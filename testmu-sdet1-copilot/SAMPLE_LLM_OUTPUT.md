# Sample Output from LLM-Powered Test Failure Analysis

## Example 1: Login Form Validation Failure

### Test Execution
```
Test: TC_LOGIN_001 - Valid login with correct credentials
Status: FAILED
Duration: 2.341s
```

### Original Error
```
Assertion failed: Expected navigation to dashboard after valid login, 
but remained on login page
```

### AI-Generated Failure Analysis (from Claude API)

```
SUMMARY: Login form validation failed - server did not accept credentials
ROOT_CAUSE: API endpoint returned 401 Unauthorized, likely due to invalid credentials in test environment or API endpoint misconfiguration
SUGGESTED_FIX: Verify login credentials are correct in test configuration. Run credential validation: POST /api/v1/auth/login to manually test credentials before test execution
SEVERITY: HIGH
RELATED_ELEMENTS: email-input, password-input, login-button, error-message-container
```

### Report Attachment
```
AI-Generated Failure Analysis
==============================
Summary: Login form validation failed - server did not accept credentials
Root Cause: API endpoint returned 401 Unauthorized, likely due to invalid credentials in test environment or API endpoint misconfiguration
Suggested Fix: Verify login credentials are correct in test configuration. Run credential validation: POST /api/v1/auth/login to manually test credentials before test execution
Severity: HIGH
Affected Elements: email-input, password-input, login-button, error-message-container
```

---

## Example 2: Dashboard Widget Load Performance Failure

### Test Execution
```
Test: TC_DASHBOARD_001 - Test Summary widget loads within 3 seconds
Status: FAILED
Duration: 5.127s
Load Time: 4,850ms
```

### Original Error
```
Assertion failed: Test Summary widget should load in less than 3 seconds, took 4850ms
```

### AI-Generated Failure Analysis

```
SUMMARY: Widget load time exceeded SLA - 4.85 seconds vs 3 second target
ROOT_CAUSE: Either API endpoint is slow (check /api/v1/tests endpoint response time) or widget rendering has performance issue. HTML parsing/React rendering may be blocking main thread.
SUGGESTED_FIX: 1) Check API response time: time curl https://api.testmu.io/v1/tests --header "Authorization: Bearer token"  2) Profile React component rendering using Chrome DevTools Performance tab  3) Consider implementing virtual scrolling if rendering large datasets  4) Defer non-critical widget initialization
SEVERITY: MEDIUM
RELATED_ELEMENTS: test-summary-widget, widget-loading-spinner, data-fetch-api-call
```

---

## Example 3: SQL Injection Handling Test

### Test Execution
```
Test: TC_LOGIN_008 - SQL injection attempt safely handled
Status: FAILED
Duration: 1.234s
```

### Original Error
```
Assertion failed: SQL injection attempt should be rejected with error
```

### AI-Generated Failure Analysis

```
SUMMARY: Application accepted potentially malicious SQL injection payload without sanitization
ROOT_CAUSE: Email field validation may not be properly escaping special characters or using parameterized queries. Payload "admin'--" was accepted by email regex validator
SUGGESTED_FIX: CRITICAL: Ensure backend uses parameterized SQL queries (prepared statements). Verify email validation regex rejects special characters like quotes. Test payload: admin'-- should fail email format validation. Update regex to: ^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$
SEVERITY: CRITICAL
RELATED_ELEMENTS: email-input-field, email-validation-error-message, authentication-endpoint
```

---

## Example 4: API Rate Limiting Failure

### Test Execution
```
Test: TC_API_RATELIMIT_002 - 101st request returns 429
Status: FAILED
Duration: 65.432s
```

### Original Error
```
Assertion failed: 101st request should return 429 Too Many Requests status, got 200
```

### AI-Generated Failure Analysis

```
SUMMARY: Rate limiting not enforced - 101st request succeeded when should be blocked
ROOT_CAUSE: Rate limiter middleware may not be installed or activated. Redis rate limit counter may not be incrementing or TTL resetting incorrectly. Possible causes: 1) Middleware not in request pipeline 2) Rate limit reset happens before expected 3) Different rate limit per endpoint vs global
SUGGESTED_FIX: 1) Verify rate limiting middleware is installed (npm ls express-rate-limit) 2) Check Redis is running and accessible 3) Review rate limit configuration - ensure 100/min is set correctly 4) Add logging to middleware to trace limit increments 5) Test manually: for i in {1..101}; do curl -H "Authorization: Bearer token" https://api.testmu.io/v1/tests; done | grep -c HTTP/429
SEVERITY: HIGH
RELATED_ELEMENTS: rate-limit-middleware, redis-cache-backend, authorization-header
```

---

## Example 5: Permission-Based Access Failure

### Test Execution
```
Test: TC_DASHBOARD_010 - Permission-based widget visibility for admin user
Status: FAILED
Duration: 2.145s
```

### Original Error
```
Assertion failed: Admin user should see all dashboard widgets
```

### AI-Generated Failure Analysis

```
SUMMARY: Advanced Analytics widget is hidden from admin user when should be visible
ROOT_CAUSE: Widget visibility is controlled client-side via CSS/JavaScript rather than server-side permission checks. Browser dev tools may show widget is rendered but hidden. Permission data may not have "admin" role or advanced-analytics feature flag is disabled
SUGGESTED_FIX: 1) Verify user role in response: GET /api/v1/me should return role: "admin" 2) Check feature flags: GET /api/v1/features should include advanced-analytics: true 3) Inspect CSS on widget: should not have display:none or visible:hidden 4) Server should only render widget HTML to authorized users, not hide via CSS 5) Verify database: SELECT widgets.* FROM user_permissions WHERE user_id=X AND role='admin'
SEVERITY: MEDIUM
RELATED_ELEMENTS: advanced-analytics-widget, permission-check-middleware, user-role-selector
```

---

## Example 6: Session Expiry Test Failure

### Test Execution
```
Test: TC_LOGIN_005 - Session expires after 30 minutes inactivity
Status: FAILED
Duration: 0.892s
```

### Original Error
```
Assertion failed: User should be redirected to login after session expiry
```

### AI-Generated Failure Analysis

```
SUMMARY: Expired session did not trigger redirect to login page
ROOT_CAUSE: Session expiry validation only happens on page reload/new request, but application uses JWT in memory. Expired cookie was removed but token in Authorization header is still being validated. May be 30-min timeout is not enforced by API
SUGGESTED_FIX: 1) Verify auth interceptor checks token expiry before every request 2) In API response, check if 401 response triggers logout 3) Review backend token validation - ensure getTokenExpiry() is called 4) Clear localStorage/sessionStorage on 401: fetch will fail, triggering redirect 5) Add logging: console.log('Token check:', new Date() - loginTime) to verify timeout duration
SEVERITY: HIGH
RELATED_ELEMENTS: session-token, jwt-expiry-check, auth-interceptor, logout-handler
```

---

## Key Features of AI Analysis

### 1. **Context-Aware**
- Includes specific error messages and values
- References actual test data and assertions
- Considers application architecture (frontend/backend)

### 2. **Technical Depth**
- Suggests specific debugging commands (curl, npm, grep)
- References specific technologies (Redis, React, Express)
- Provides configuration checklist items

### 3. **Actionable**
- "Suggested Fix" is concrete and executable
- Includes specific file/config locations
- Provides step-by-step verification

### 4. **Severity Classification**
- CRITICAL: Security issues, data loss risk
- HIGH: Core functionality broken, production impact
- MEDIUM: Feature degraded, workarounds possible
- LOW: Edge cases, nice-to-have fixes

### 5. **Element Identification**
- Lists specific UI elements or API components
- Helps QA focus investigation efforts
- References data selectors (data-widget, etc.)

---

## Integration in Test Reports

These AI analysis blocks are automatically attached to HTML test reports under each failed test:

```html
<section class="test-result failed">
  <h2>TC_LOGIN_001: Valid login with correct credentials</h2>
  <div class="ai-analysis">
    <h3>AI-Generated Failure Analysis</h3>
    <p><strong>Summary:</strong> [LLM output]</p>
    <p><strong>Root Cause:</strong> [LLM output]</p>
    <p><strong>Suggested Fix:</strong> [LLM output]</p>
    <p><strong>Severity:</strong> [HIGH|MEDIUM|LOW]</p>
  </div>
</section>
```

---

## How This Helps QA Teams

1. **Faster Root Cause Analysis**: AI provides starting point for investigation
2. **Knowledge Transfer**: AI explains technical details for junior QAs
3. **Reduced Context-Switching**: Failure analysis attached to test result
4. **Better Documentation**: Suggested fixes become wiki entries
5. **Smarter Retries**: Classification helps determine if retry will help
6. **Production Insights**: API errors hint at infrastructure issues

---

**Note**: These are realistic examples based on the Framework design. Actual output from Claude API will vary based on real test failures and page state captured at runtime.
