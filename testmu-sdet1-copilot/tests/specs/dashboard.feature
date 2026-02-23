Feature: Dashboard Module - User Interface and Data Presentation

  Background:
    Given I am logged in as a valid user
    And I am on the TestMu dashboard

  # Widget Loading Tests
  Scenario: Test Summary widget loads within 3 seconds
    Given I navigate to the dashboard
    When the page starts loading
    And the Test Summary widget begins rendering
    Then the widget should fully load within 3 seconds
    And the widget should display the correct number of tests

  Scenario: Test Summary widget displays correct data from database
    Given there are 45 total tests in the database
    And 30 tests have status "passed"
    And 12 tests have status "failed"
    And 3 tests have status "pending"
    When I view the Test Summary widget
    Then the widget should show "45 Total Tests"
    And the widget should show "30 Passed"
    And the widget should show "12 Failed"
    And the widget should show "3 Pending"

  Scenario: Execution Timeline widget displays recent test runs
    Given the last 5 test runs occurred within the past 24 hours
    When I view the Execution Timeline widget
    Then I should see entries for all 5 recent runs
    And each run should display execution timestamp
    And each run should display result status (pass/fail)
    And entries should be ordered chronologically (newest first)

  Scenario: Empty state handling when no test data exists
    Given a fresh user account with no test runs
    When I view the Execution Timeline widget
    Then I should see a message "No test runs yet"
    And a helpful message directing me to create tests
    And the widget should not display errors

  Scenario: Performance Metrics widget loads with default data
    Given I view the dashboard
    When the Performance Metrics widget loads
    Then I should see "Pass Rate" metric
    And I should see "Average Execution Time" metric
    And I should see "Total Runs" counter
    And all metrics should display numeric values

  # Data Accuracy Tests
  Scenario: Real-time update refreshes dashboard metrics
    Given I am viewing the dashboard with 80% pass rate
    When a new test run completes with "pass" status
    Then the dashboard should automatically refresh within 2 seconds
    And the Test Summary widget should increment the test count
    And the pass rate should update to reflect the new result

  Scenario: Team Activity widget shows last 10 actions chronologically
    Given there are 25 recent team actions in the database
    When I view the Team Activity widget
    Then I should see exactly 10 most recent actions
    And actions should be ordered newest first
    And each action should show: user name, action type, timestamp
    And I should see a "View All" link to access remaining actions

  Scenario: Widget data matches source information
    Given the database shows:
      | Metric              | Value |
      | Total Tests         | 120   |
      | Passing Tests       | 95    |
      | Failing Tests       | 18    |
      | Pending Tests       | 7     |
    When I view all dashboard widgets
    Then the Test Summary widget should match all database values exactly

  # Filter and Sort Tests
  Scenario: Filter by project updates all relevant widgets
    Given there are 50 tests in Project A and 30 tests in Project B
    When I select "Project A" from the project filter
    Then Test Summary should show "50 Total Tests"
    And the Execution Timeline should only show Project A runs
    And the Performance Metrics should calculate based on Project A only

  Scenario: Date range filter accuracy
    Given tests with execution dates spanning 6 months
    When I set date range filter to "Last 7 days"
    Then only test runs from the last 7 days should be displayed
    And the Test Summary should count only filtered tests
    And the Performance Metrics should recalculate for the date range

  Scenario: Status filter excludes unwanted test results
    Given the dashboard displays mixed test statuses
    When I click filter by "Failed" status
    Then only failed test runs should display
    And the Test Summary should show "0 Passed"
    And the Team Activity should show only failure-related actions

  Scenario: Sort order persists in user session
    Given I am on the dashboard
    When I click "Sort by Execution Time (Descending)"
    And I navigate away from the dashboard
    And I return to the dashboard
    Then the tests should still be sorted by Execution Time (Descending)

  Scenario: Multiple filters work in combination
    Given various test data across projects and dates
    When I apply filter: Project = "Checkout", Status = "Failed", Date Range = "Last 30 days"
    Then all widgets should display data matching ALL filter criteria
    And no data outside the combined filters should be shown

  # Responsive Layout Tests
  Scenario: Desktop view displays 4-column grid layout
    Given I view the dashboard on a desktop (1920x1080)
    When the dashboard renders
    Then I should see 4 widgets per row
    And the Test Summary widget should be in column 1
    And no horizontal scrolling should be required
    And all widgets should be fully visible

  Scenario: Tablet view displays 2-column layout
    Given I view the dashboard on a tablet (768x1024)
    When the dashboard renders
    Then I should see 2 widgets per row
    And widgets should stack vertically in 2 columns
    And no horizontal scrolling should appear
    And touch targets should be at least 44x44 pixels

  Scenario: Mobile view displays single-column stacked layout
    Given I view the dashboard on a mobile device (375x667)
    When the dashboard renders
    Then I should see 1 widget per row
    And all widgets should stack vertically
    And no horizontal scrolling should occur
    And the sidebar navigation should convert to mobile menu

  Scenario: Responsive images and charts scale properly
    Given the Performance Metrics chart is displayed
    When I resize the browser from desktop (1920) to mobile (375)
    Then the chart should redraw at each viewport size
    And no data should be cut off or hidden
    And axis labels should remain readable at all sizes

  # Permission-Based Visibility Tests
  Scenario: Admin user sees all dashboard widgets
    Given I am logged in as an admin user
    When I view the dashboard
    Then I should see all 5 widgets:
      | Test Summary      |
      | Execution Timeline |
      | Performance Metrics |
      | Team Activity      |
      | Advanced Analytics |

  Scenario: QA Lead sees scope-limited widgets
    Given I am logged in as a QA Lead
    When I view the dashboard
    Then I should see only my assigned project's widgets
    And the Advanced Analytics widget should be hidden
    And the Team Activity widget should show team-only actions

  Scenario: Tester sees read-only dashboard
    Given I am logged in as a Tester role
    When I view the dashboard
    Then all widgets should display in read-only mode
    And I should not see "Edit", "Delete", or "Configure" buttons
    And I should see only summary information

  Scenario: Unauthorized user is redirected from dashboard
    Given I have an expired session
    When I attempt to access /dashboard directly
    Then I should be redirected to /login
    And the dashboard page should not load
    And an error message should appear: "Please log in to continue"

  Scenario: Widget visibility is enforced server-side
    Given I am logged in as a Tester
    When I open browser developer tools
    And I attempt to unhide hidden widgets via CSS
    And I refresh the page
    Then the widgets should remain hidden
    And the server should enforce permission on reload
