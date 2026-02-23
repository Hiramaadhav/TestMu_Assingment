import { Page, TestInfo } from '@playwright/test';
import { FailureExplanation, FailureExplainer } from './llm-integration';

export class TestHelper {
  private failureExplainer: FailureExplainer;

  constructor() {
    this.failureExplainer = new FailureExplainer();
  }

  /**
   * Enhanced assertion that automatically explains failures using LLM
   */
  async assertWithExplanation(
    condition: boolean,
    message: string,
    page: Page,
    testInfo: TestInfo,
    apiResponse?: any
  ): Promise<void> {
    if (condition) {
      return; // Assertion passed
    }

    // Capture page state for LLM analysis
    const pageState = await this.capturePageState(page);

    // Get LLM explanation
    const explanation = await this.failureExplainer.explainFailure({
      errorMessage: message,
      pageState,
      apiResponse,
      testContext: {
        testName: testInfo.title,
        moduleName: testInfo.file,
        screenshot: testInfo.outputPath('failure.png'),
      },
    });

    // Attach to test report
    await this.attachExplanationToReport(testInfo, explanation);

    throw new Error(
      `Assertion failed: ${message}\n\nAI Analysis:\n${explanation.rootCause}\n\nSuggested Fix: ${explanation.suggestedFix}`
    );
  }

  private async capturePageState(page: Page): Promise<string> {
    try {
      const title = await page.title();
      const url = page.url();
      const html = await page.content();

      // Return sanitized HTML (first 2000 chars to avoid token limits)
      return `Title: ${title}\nURL: ${url}\n\nHTML Preview:\n${html.substring(0, 2000)}...`;
    } catch (error) {
      return 'Failed to capture page state';
    }
  }

  private async attachExplanationToReport(
    testInfo: TestInfo,
    explanation: FailureExplanation
  ): Promise<void> {
    const report = `
AI-Generated Failure Analysis
==============================
Summary: ${explanation.summary}
Root Cause: ${explanation.rootCause}
Suggested Fix: ${explanation.suggestedFix}
Severity: ${explanation.severity}
${explanation.relatedElements ? `Affected Elements: ${explanation.relatedElements.join(', ')}` : ''}`;

    testInfo.attach('ai-failure-analysis', {
      body: report,
      contentType: 'text/plain',
    });
  }
}

export class APIHelper {
  async validateResponse(
    status: number,
    expectedStatus: number,
    testInfo: TestInfo
  ): Promise<void> {
    const helper = new TestHelper();
    await helper.assertWithExplanation(
      status === expectedStatus,
      `Expected status ${expectedStatus}, got ${status}`,
      null as any,
      testInfo,
      { status }
    );
  }
}
