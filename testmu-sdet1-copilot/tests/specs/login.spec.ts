import { test, expect } from '@playwright/test';
import { TestHelper } from '../src/test-helper';

// Sample Login Tests - Implemented with LLM Failure Explanation
test.describe('Login Module - With LLM Failure Analysis', () => {
  let testHelper: TestHelper;

  test.beforeEach(async ({ page }) => {
    testHelper = new TestHelper();
    await page.goto('https://testmu-demo.example.com/login');
  });

  test('TC_LOGIN_001: Valid login with correct credentials', async ({ page, testInfo }) => {
    // Arrange
    const emailInput = page.locator('input[type="email"]');
    const passwordInput = page.locator('input[type="password"]');
    const loginButton = page.locator('button:has-text("Login")');

    // Act
    await emailInput.fill('testuser@example.com');
    await passwordInput.fill('SecurePass123!');
    await loginButton.click();

    // Assert with LLM Explanation on Failure
    await page.waitForNavigation();
    const isOnDashboard = page.url().includes('/dashboard');

    await testHelper.assertWithExplanation(
      isOnDashboard,
      'Expected navigation to dashboard after valid login, but remained on login page',
      page,
      testInfo
    );

    // Verify dashboard is loaded
    await testHelper.assertWithExplanation(
      await page.locator('[data-widget="test-summary"]').isVisible(),
      'Test Summary widget should be visible on dashboard',
      page,
      testInfo
    );
  });

  test('TC_LOGIN_002: Invalid email format rejection', async ({ page, testInfo }) => {
    const emailInput = page.locator('input[type="email"]');
    const passwordInput = page.locator('input[type="password"]');
    const loginButton = page.locator('button:has-text("Login")');
    const errorMessage = page.locator('[role="alert"]');

    // Act
    await emailInput.fill('invalid-email-format');
    await passwordInput.fill('SecurePass123!');
    await loginButton.click();

    // Assert
    const errorVisible = await errorMessage.isVisible();
    await testHelper.assertWithExplanation(
      errorVisible,
      'Error message should display for invalid email format',
      page,
      testInfo
    );

    const errorText = await errorMessage.textContent();
    await testHelper.assertWithExplanation(
      errorText?.includes('valid email') || false,
      'Error message should mention valid email format requirement',
      page,
      testInfo
    );
  });

  test('TC_LOGIN_003: Non-existent user login attempt', async ({ page, testInfo }) => {
    const emailInput = page.locator('input[type="email"]');
    const passwordInput = page.locator('input[type="password"]');
    const loginButton = page.locator('button:has-text("Login")');
    const errorMessage = page.locator('[role="alert"]');

    await emailInput.fill('nonexistent@example.com');
    await passwordInput.fill('SecurePass123!');
    await loginButton.click();

    // Capture error for LLM analysis
    const errorText = await errorMessage.textContent();
    await page.waitForTimeout(500); // Wait for error to settle

    await testHelper.assertWithExplanation(
      await errorMessage.isVisible(),
      `Login should fail for non-existent user. Error: ${errorText}`,
      page,
      testInfo,
      { errorMessage: errorText }
    );

    // Verify still on login page
    const stillOnLogin = page.url().includes('/login');
    await testHelper.assertWithExplanation(
      stillOnLogin,
      'Should remain on login page after failed attempt',
      page,
      testInfo
    );
  });

  test('TC_LOGIN_004: Account lockout after failed attempts', async ({ page, testInfo }) => {
    const emailInput = page.locator('input[type="email"]');
    const passwordInput = page.locator('input[type="password"]');
    const loginButton = page.locator('button:has-text("Login")');
    const lockoutMessage = page.locator('text=Account temporarily locked');

    // Simulate 5 failed attempts
    for (let i = 0; i < 5; i++) {
      await emailInput.fill('testuser@example.com');
      await passwordInput.fill('WrongPassword');
      await loginButton.click();
      await page.waitForTimeout(500);
      await emailInput.clear();
      await passwordInput.clear();
    }

    // Assert lockout
    const isLockedOut = await lockoutMessage.isVisible();
    await testHelper.assertWithExplanation(
      isLockedOut,
      'Account should be locked after 5 failed attempts',
      page,
      testInfo
    );

    const lockoutSetting = await loginButton.isEnabled();
    await testHelper.assertWithExplanation(
      !lockoutSetting,
      'Login button should be disabled when account is locked',
      page,
      testInfo
    );
  });

  test('TC_LOGIN_005: Session expiry after 30 minutes inactivity', async ({
    page,
    testInfo,
  }) => {
    // This test would require session management
    // In production, would mock timer or use test-specific endpoints

    // Act: Simulate 30 minutes of inactivity
    // This is a simplified version - production would use time-mocking libraries
    await page.context().addCookies([
      {
        name: 'session_token',
        value: 'expired-session-token',
        url: 'https://testmu-demo.example.com',
        expires: Math.floor(Date.now() / 1000) - 60, // Already expired
      },
    ]);

    await page.reload();

    // Assert
    const redirectedToLogin = page.url().includes('/login');
    await testHelper.assertWithExplanation(
      redirectedToLogin,
      'User should be redirected to login after session expiry',
      page,
      testInfo
    );
  });

  test('TC_LOGIN_006: Remember Me functionality', async ({ page, testInfo }) => {
    const emailInput = page.locator('input[type="email"]');
    const passwordInput = page.locator('input[type="password"]');
    const rememberMeCheckbox = page.locator('input[type="checkbox"]');
    const loginButton = page.locator('button:has-text("Login")');

    // Act
    await emailInput.fill('testuser@example.com');
    await passwordInput.fill('SecurePass123!');
    await rememberMeCheckbox.check();
    await loginButton.click();

    // Assert: Should navigate to dashboard
    await page.waitForNavigation();
    const cookies = await page.context().cookies();
    const hasPersistentCookie = cookies.some((c) => c.name === 'remember_token');

    await testHelper.assertWithExplanation(
      hasPersistentCookie,
      'Remember Me token should be set as persistent cookie',
      page,
      testInfo,
      { cookies }
    );
  });

  test('TC_LOGIN_007: CSRF token validation', async ({ page, testInfo }) => {
    const csrfToken = page.locator('input[name="csrf_token"]');
    const isPresent = await csrfToken.isVisible();

    await testHelper.assertWithExplanation(
      isPresent,
      'CSRF token field should be present on login form',
      page,
      testInfo
    );

    const tokenValue = await csrfToken.inputValue();
    await testHelper.assertWithExplanation(
      tokenValue && tokenValue.length > 20,
      'CSRF token should have meaningful value',
      page,
      testInfo
    );
  });

  test('TC_LOGIN_008: SQL injection attempt safely handled', async ({ page, testInfo }) => {
    const emailInput = page.locator('input[type="email"]');
    const passwordInput = page.locator('input[type="password"]');
    const loginButton = page.locator('button:has-text("Login")');
    const errorMessage = page.locator('[role="alert"]');

    // Act: Attempt SQL injection
    await emailInput.fill("admin'--");
    await passwordInput.fill('anything');
    await loginButton.click();

    // Assert: Should fail gracefully
    const showsError = await errorMessage.isVisible();
    await testHelper.assertWithExplanation(
      showsError,
      'SQL injection attempt should be rejected with error',
      page,
      testInfo,
      {
        vulnerabilityTest: 'sql-injection',
        attemptedPayload: "admin'--",
      }
    );

    // App should remain responsive
    const pageIsResponsive = await page.evaluate(() => document.readyState) === 'complete';
    await testHelper.assertWithExplanation(
      pageIsResponsive,
      'Page should remain responsive after injection attempt',
      page,
      testInfo
    );
  });
});
