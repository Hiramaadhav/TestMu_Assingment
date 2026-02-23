# TestMu SDET - AI-Assisted QA Automation

A comprehensive test automation framework for TestMu's web-based test management platform, featuring AI-powered test failure analysis and intelligent test generation.

## Overview

This project demonstrates:
- **LLM-Driven Test Generation**: Using Claude to generate comprehensive test cases
- **AI-Powered Failure Analysis**: Real-time explanation of test failures with suggested fixes
- **Production-Grade Framework**: Playwright + TypeScript with scalable architecture
- **Enterprise Patterns**: Page Object Model, test helpers, structured reporting

## Project Structure

```
testmu-sdet1-copilot/
├── src/
│   ├── llm-integration.ts       # Core LLM integration (Claude API)
│   └── test-helper.ts           # Enhanced assertions with LLM analysis
├── tests/
│   ├── specs/
│   │   ├── login.feature        # Login test cases (Gherkin)
│   │   ├── login.spec.ts        # Login automation (TypeScript)
│   │   ├── dashboard.feature    # Dashboard test cases (Gherkin)
│   │   ├── dashboard.spec.ts    # Dashboard automation (TypeScript)
│   │   ├── api-tests.json       # REST API test specifications
│   │   └── api.spec.ts          # API test automation (TypeScript)
│   ├── fixtures/                # Test data and fixtures
│   └── utils/                   # Utility functions
├── reports/                     # Test execution reports
├── playwright.config.ts         # Playwright configuration
├── tsconfig.json               # TypeScript configuration
├── package.json                # NPM dependencies
├── prompts.md                  # All AI prompts used for test generation
└── README.md                   # This file
```

## Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- ANTHROPIC_API_KEY (optional, for full LLM integration)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/testmu-sdet1-copilot.git
cd testmu-sdet1-copilot

# Install dependencies
npm install

# Install browser binaries
npx playwright install
```

### Environment Setup

```bash
# Copy sample env file
cp .env.example .env

# Add your API keys
# ANTHROPIC_API_KEY=your_api_key_here
```

### Running Tests

```bash
# Run all tests
npm test

# Run specific test module
npm run test:login
npm run test:dashboard
npm run test:api

# Run tests in debug mode (interactive)
npm run test:debug

# View HTML report
npm run report
```

## Features

### 1. LLM-Powered Test Generation
- **Prompt Engineering**: Carefully designed prompts to generate high-quality test cases
- **Output Formats**: Gherkin (BDD), JSON (API), and executable TypeScript
- **Coverage**: 50+ test cases across 3 modules (Login, Dashboard, API)
- **See**: `prompts.md` for exact prompts used

### 2. AI Failure Analysis (Option A Selected)
When a test fails:
1. Page state/API response is captured
2. Context is sent to Claude API
3. LLM provides:
   - Plain English explanation of what broke
   - Root cause analysis
   - Suggested fix with specific steps
   - Severity classification
   - Related UI elements
4. Output attached to test report for investigation

**Why Option A over Option B?**
- Integrated into test execution pipeline (no post-run process)
- Provides immediate, actionable insights
- Captures full context at failure time
- Reduces context-switching between reports and debugging
- Generates suggested fixes, not just classification

### 3. Test Coverage

#### Login Module
- Valid/invalid credentials
- Email format validation
- Password constraints
- Account lockout after 5 failed attempts
- Session management (30-min timeout)
- CSRF token validation
- SQL injection handling
- Password reset flow
- Remember Me functionality

#### Dashboard Module
- Widget loading performance (< 3 seconds)
- Data accuracy validation
- Real-time metric updates
- Filter and sort functionality
- Responsive design (desktop/tablet/mobile)
- Permission-based visibility
- Pagination and sorting

#### REST API
- Authentication (JWT tokens)
- CRUD operations (Create, Read, Update, Delete)
- Error handling (4xx/5xx)
- Data validation (email, enums, ranges)
- Pagination (limit, offset, total count)
- Rate limiting (100 req/min)
- Concurrency handling

## AI Integration Details

### LLM API Integration

The `FailureExplainer` class in `src/llm-integration.ts`:
- Connects to Claude API via HTTP
- Sends structured prompts with page state/API responses
- Parses structured LLM responses
- Attaches analysis to test reports

```typescript
// Example usage in test
await testHelper.assertWithExplanation(
  condition,
  errorMessage,
  page,
  testInfo,
  apiResponse // Optional: send API response for LLM analysis
);
```

### Fallback Mode
If `ANTHROPIC_API_KEY` is not set, the framework:
- Uses simulated explanations for demonstration
- Still provides structured analysis format
- Allows tests to run without API dependency

### Sample LLM Output
```
SUMMARY: Login form validation failed - credentials not accepted
ROOT_CAUSE: Invalid credentials were provided, but the error message did not appear as expected
SUGGESTED_FIX: Verify that test credentials are correct, or check if API returned 401 status
SEVERITY: HIGH
RELATED_ELEMENTS: email-input, password-input, login-button, error-message
```

## Prompt Engineering Details

All prompts and iterations are documented in `prompts.md`:
- **Specificity**: Field names, UI element IDs, validation rules
- **Structure**: Clear Given-When-Then for BDD; field-by-field for API
- **Coverage Areas**: Happy path, edge cases, security, performance
- **Output Format**: Explicitly specified (Gherkin, JSON, etc.)

### Key Prompt Improvements Made
1. Added specific system constraints (30-min timeout, 5-attempt lockout, rate limits)
2. Included exact error scenarios with HTTP status codes
3. Separated test categories (happy path, errors, security)
4. Specified required assertions per test
5. Added security test cases (SQL injection, CSRF, brute force)

## Test Execution Flow

```
Test Starts
    ↓
Test Setup (login, navigate)
    ↓
Test Action (fill form, submit, API call)
    ↓
Assertion with LLM
    ├─ Condition met? → Pass
    └─ Condition fails → Capture context
                        ↓
                    Send to Claude API
                        ↓
                    Get explanation
                        ↓
                    Attach to report
                        ↓
                    Throw error (test fails)
    ↓
Test Teardown
    ↓
Report Generation (includes AI analysis)
```

## Configuration

### Playwright Configuration

Edit `playwright.config.ts`:
- Base URL
- Timeouts
- Browser settings
- Report formats

### Test Environment

Set in environment variables or `.env`:
```bash
ANTHROPIC_API_KEY=sk-ant-v4-...
TEST_BASE_URL=https://testmu-demo.example.com
TEST_API_URL=https://api.testmu.io
```

## Reporting

### Report Types
- **HTML Report**: `npm run report` - Interactive test results
- **JSON Report**: `reports/results.json` - Structured data
- **JUnit XML**: `reports/junit.xml` - CI/CD integration

### AI Analysis in Reports
Each test report includes:
- Test name, status, duration
- Error message (if failed)
- **AI-Generated Analysis** (new!)
  - Summary
  - Root cause
  - Suggested fix
  - Related elements
  - Severity level

## Development Guidelines

### Adding New Tests

1. **Create Feature File** (optional, for BDD clarity)
   ```gherkin
   Scenario: Clear test name
     Given preconditions
     When action
     Then assertion
   ```

2. **Create Test Spec** (TypeScript)
   ```typescript
   test('TC_MODULE_001: Clear test name', async ({ page, testInfo }) => {
     // Use testHelper.assertWithExplanation for automatic LLM analysis
     await testHelper.assertWithExplanation(
       condition,
       'Human-readable error message',
       page,
       testInfo,
       optionalContextData
     );
   });
   ```

### Best Practices
- Use `testHelper.assertWithExplanation()` instead of raw `expect()`
- Include context data (API responses, page states) with assertions
- Write clear error messages that explain what should happen
- Keep tests independent and idempotent
- Use data-attributes for element selection (`data-widget`, `data-testid`)

## CI/CD Integration

### GitHub Actions Example
```yaml
name: Run Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: npm install
      - run: npx playwright install --with-deps
      - run: npm test
      - uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: reports/html
```

## Known Limitations & Future Work

### Current Limitations
1. **LLM API Dependency**: Requires Anthropic API key for full feature
2. **Test Environment**: Requires actual TestMu staging environment
3. **Token Limits**: Large page HTML may be truncated (first 2000 chars)
4. **Static Selectors**: Tests use hardcoded selectors (could use data-attributes)

### Future Enhancements
1. **Test Generation Pipeline**: Auto-generate tests from OpenAPI specs
2. **Visual Regression**: LLM-assisted visual diff analysis
3. **Self-Healing**: Auto-correct broken selectors using LLM
4. **Performance Intelligence**: ML-based performance regression detection
5. **Flaky Test Classifier**: Implement Option B alongside Option A
6. **Multi-Modal Analysis**: Include screenshot analysis in failure explanation
7. **Integration Tests**: Add cross-module and E2E test suites
8. **Load Testing**: Performance testing with LLM-based optimization
9. **Custom Models**: Fine-tune LLM on TestMu-specific failure patterns
10. **Documentation Generation**: Auto-generate test reports with AI summaries

## Troubleshooting

### Tests Time Out
- Increase timeout in `playwright.config.ts`
- Check if base URL is accessible
- Verify network connectivity

### LLM API Errors
- Check `ANTHROPIC_API_KEY` is set
- Verify API key has required permissions
- Check API quota and rate limits
- Review error logs for specific error codes

### Selector Not Found
- Verify page loaded correctly
- Check if element is within viewport
- Use `--debug` mode to inspect page
- Update selectors if page changed

### Flaky Tests
- Use `waitFor()` instead of fixed delays
- Verify test data exists before assertions
- Check for race conditions in async code
- Review LLM suggestions in failed reports

## Contributing

1. Create feature branch: `git checkout -b feature/add-new-tests`
2. Add tests with LLM integration
3. Update `prompts.md` if using new prompts
4. Run full test suite: `npm test`
5. Commit with message referencing AI tools used
6. Push and create pull request

## Support

For issues or questions:
1. Check `ai-usage-log.md` for AI tool usage patterns
2. Review test reports with AI analysis
3. See `prompts.md` for test generation methodology
4. Check existing issues/discussions

## License

MIT

## Acknowledgments

- Built with [Playwright](https://playwright.dev/)
- AI-Powered with [Claude](https://claude.ai/)
- Test generation methodology inspired by domain-driven testing
