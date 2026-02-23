import axios from 'axios';

/**
 * LLM Integration for Test Failure Analysis
 * Uses Claude API to explain test failures and suggest fixes
 * 
 * Why Option A (Failure Explainer)?
 * - Integrated directly into test execution pipeline
 * - Provides immediate actionable insights when tests fail
 * - Reduces context-switching between test reports and debugging
 * - Captures full page/API state for accurate analysis
 * - Generates suggested fixes alongside explanations
 */

export interface FailureExplanation {
  summary: string;
  rootCause: string;
  suggestedFix: string;
  relatedElements?: string[];
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
}

interface LLMRequest {
  pageState?: string;
  apiResponse?: any;
  errorMessage: string;
  testContext: {
    testName: string;
    moduleName: string;
    screenshot?: string;
  };
}

export class FailureExplainer {
  private apiKey: string;
  private apiEndpoint: string = 'https://api.anthropic.com/v1/messages';

  constructor() {
    this.apiKey = process.env.ANTHROPIC_API_KEY || '';
    if (!this.apiKey) {
      console.warn('ANTHROPIC_API_KEY not set. LLM analysis will be simulated.');
    }
  }

  async explainFailure(request: LLMRequest): Promise<FailureExplanation> {
    if (!this.apiKey) {
      return this.simulateExplanation(request);
    }

    const prompt = this.buildPrompt(request);

    try {
      const response = await axios.post(
        this.apiEndpoint,
        {
          model: 'claude-3-5-sonnet-20241022',
          max_tokens: 1024,
          messages: [
            {
              role: 'user',
              content: prompt,
            },
          ],
        },
        {
          headers: {
            'x-api-key': this.apiKey,
            'anthropic-version': '2023-06-01',
            'content-type': 'application/json',
          },
        }
      );

      const analysisText = response.data.content[0].text;
      return this.parseAnalysis(analysisText);
    } catch (error) {
      console.error('LLM API error:', error);
      return this.simulateExplanation(request);
    }
  }

  private buildPrompt(request: LLMRequest): string {
    return `You are a QA automation expert. Analyze this test failure and provide structured help.

Test Module: ${request.testContext.moduleName}
Test Name: ${request.testContext.testName}
Error: ${request.errorMessage}

${request.pageState ? `Page State:\n${request.pageState}\n` : ''}
${request.apiResponse ? `API Response:\n${JSON.stringify(request.apiResponse, null, 2)}\n` : ''}

Provide your analysis in this exact format:
SUMMARY: [One-line summary of what failed]
ROOT_CAUSE: [Why it failed - technical explanation]
SUGGESTED_FIX: [Specific action to resolve]
SEVERITY: [CRITICAL|HIGH|MEDIUM|LOW]
RELATED_ELEMENTS: [Comma-separated list of UI elements affected, or 'NONE']`;
  }

  private parseAnalysis(text: string): FailureExplanation {
    const lines = text.split('\n');
    const result: FailureExplanation = {
      summary: '',
      rootCause: '',
      suggestedFix: '',
      severity: 'MEDIUM',
    };

    for (const line of lines) {
      if (line.startsWith('SUMMARY:')) {
        result.summary = line.replace('SUMMARY:', '').trim();
      } else if (line.startsWith('ROOT_CAUSE:')) {
        result.rootCause = line.replace('ROOT_CAUSE:', '').trim();
      } else if (line.startsWith('SUGGESTED_FIX:')) {
        result.suggestedFix = line.replace('SUGGESTED_FIX:', '').trim();
      } else if (line.startsWith('SEVERITY:')) {
        const severity = line.replace('SEVERITY:', '').trim() as any;
        if (['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].includes(severity)) {
          result.severity = severity;
        }
      } else if (line.startsWith('RELATED_ELEMENTS:')) {
        const elements = line.replace('RELATED_ELEMENTS:', '').trim();
        if (elements && elements !== 'NONE') {
          result.relatedElements = elements.split(',').map((e) => e.trim());
        }
      }
    }

    return result;
  }

  private simulateExplanation(request: LLMRequest): FailureExplanation {
    // Fallback for when API key is not available
    const isLoginModule = request.testContext.moduleName.toLowerCase().includes('login');
    const isDashboard = request.testContext.moduleName.toLowerCase().includes('dashboard');

    if (isLoginModule) {
      return {
        summary: 'Login form validation failed - credentials not accepted',
        rootCause: 'Invalid credentials were provided, but the error message did not appear as expected',
        suggestedFix: 'Verify that the test credentials are correct, or check if API returned 401 status',
        relatedElements: ['email-input', 'password-input', 'login-button', 'error-message'],
        severity: 'HIGH',
      };
    }

    if (isDashboard) {
      return {
        summary: 'Dashboard widget failed to load within timeout period',
        rootCause: 'Widget API endpoint returned 500 error or network request timed out',
        suggestedFix: 'Check API endpoint status, verify network connectivity, increase timeout threshold',
        relatedElements: ['widget-container', 'loading-spinner'],
        severity: 'HIGH',
      };
    }

    return {
      summary: 'Test assertion failed - element not found',
      rootCause:
        'Expected DOM element was not present in the page after action execution',
      suggestedFix: 'Increase wait timeout or verify that previous action completed successfully',
      severity: 'MEDIUM',
    };
  }
}

export class FlakyTestClassifier {
  /**
   * Alternative implementation for Option B
   * Classifies test failures into: real bug, environment issue, or flaky test
   */

  async classifyFailure(
    logs: string,
    previousRuns: Array<{ passed: boolean; timestamp: Date }>
  ): Promise<{ classification: 'REAL_BUG' | 'ENVIRONMENT' | 'FLAKY'; confidence: number }> {
    // Flaky heuristic: fails sometimes but not consistently
    const failureRate = previousRuns.filter((r) => !r.passed).length / previousRuns.length;

    if (failureRate > 0.8) {
      return { classification: 'REAL_BUG', confidence: 0.95 };
    }

    if (failureRate > 0.3 && failureRate < 0.7) {
      return { classification: 'FLAKY', confidence: 0.8 };
    }

    if (logs.includes('timeout') || logs.includes('connection refused')) {
      return { classification: 'ENVIRONMENT', confidence: 0.9 };
    }

    return { classification: 'REAL_BUG', confidence: 0.6 };
  }
}
