Feature: Login Module - Authentication and Session Management

  Background:
    Given the TestMu application is loaded
    And I navigate to the login page

  # Valid Login Scenarios
  Scenario: User logs in with valid credentials
    Given the login page is displayed
    When I enter email "testuser@example.com"
    And I enter password "SecurePass123!"
    And I click the login button
    Then I should see the dashboard
    And the URL should be "/dashboard"

  Scenario: User logs in and is redirected to dashboard
    Given I have a valid TestMu account with email "qa.engineer@testmu.io"
    When I enter email "qa.engineer@testmu.io"
    And I enter password "TestPass2024!"
    And I click the login button
    Then the page should redirect to "/dashboard"
    And I should see the Test Summary widget
    And the user session should be active

  Scenario: Remember Me functionality persists user login
    Given the login page is displayed
    When I enter email "testuser@example.com"
    And I enter password "SecurePass123!"
    And I click the "Remember Me" checkbox
    And I click the login button
    Then I should be logged in
    When I close the browser
    And I reopen the application
    Then I should be automatically logged in to the dashboard

  # Invalid Credentials Scenarios
  Scenario: Invalid email format is rejected
    Given the login page is displayed
    When I enter email "invalid-email-format"
    And I enter password "SecurePass123!"
    And I click the login button
    Then I should see an error message "Please enter a valid email address"
    And I should remain on the login page

  Scenario: Non-existent user login attempt
    Given the login page is displayed
    When I enter email "nonexistent@example.com"
    And I enter password "SecurePass123!"
    And I click the login button
    Then I should see an error message containing "Invalid credentials"
    And the login form should be cleared
    And no session should be created

  Scenario: Correct email with incorrect password
    Given the login page is displayed
    When I enter email "testuser@example.com"
    And I enter password "WrongPassword123"
    And I click the login button
    Then I should see an error message "Invalid credentials"
    And I should remain on the login page

  Scenario: Password field with less than 8 characters is rejected
    Given the login page is displayed
    When I enter email "testuser@example.com"
    And I enter password "Short1!"
    And I click the login button
    Then I should see an error message "Password must be at least 8 characters"
    And the login button should remain enabled

  # Account Lockout Scenarios
  Scenario: Account lockout after 5 failed login attempts
    Given the login page is displayed
    When I attempt to login 5 times with correct email "testuser@example.com" and wrong password
    Then I should see an error message "Account temporarily locked due to too many failed attempts"
    And the login button should be disabled
    And the lockout timer should display "Please try again in 15 minutes"

  Scenario: Failed login attempt counter resets after successful login
    Given my account has recorded 3 failed login attempts
    And the login page is displayed
    When I enter email "testuser@example.com"
    And I enter password "SecurePass123!"
    And I click the login button
    Then I should see the dashboard
    And the failed attempt counter for my account should be reset to 0

  # Session Management Scenarios
  Scenario: Session expires after 30 minutes of inactivity
    Given I am logged in to the TestMu application
    When 30 minutes of inactivity pass
    And I attempt to navigate to the dashboard
    Then I should be redirected to the login page
    And the session should be cleared
    And I should see the message "Your session has expired. Please log in again."

  Scenario: Active session prevents timeout
    Given I am logged in to the TestMu application
    When I interact with the dashboard after 25 minutes of initial login
    And 20 more minutes pass silently
    Then I should remain logged in
    And I should still be able to access protected pages

  # Security Scenarios
  Scenario: CSRF token is present on login form
    Given the login page is loaded
    When I inspect the login form HTML
    Then I should find a CSRF token field with attribute "name=csrf_token"
    And the token should have a unique value

  Scenario: SQL injection attempt in email field is safely handled
    Given the login page is displayed
    When I enter email "admin'--"
    And I enter password "anything"
    And I click the login button
    Then I should see an error message "Invalid credentials"
    And the database should not be queried with injected SQL
    And the application should still be responsive

  Scenario: Special characters in password are handled correctly
    Given the login page is displayed
    When I enter email "testuser@example.com"
    And I enter password "P@ssw0rd!#$%^&*()"
    And I click the login button
    Then I should see the dashboard
    And the session should be created successfully

  # Forgot Password Functionality
  Scenario: Forgot Password link is visible on login page
    Given the login page is displayed
    Then I should see a "Forgot Password?" link
    When I click the "Forgot Password?" link
    Then I should be navigated to the password reset page

  Scenario: Password reset email is sent for valid account
    Given I am on the password reset page
    When I enter email "testuser@example.com"
    And I click "Send Reset Link"
    Then I should see a confirmation message "Check your email for reset instructions"
    And an email containing a reset link should be sent to "testuser@example.com"
    And the reset link should be valid for 24 hours
