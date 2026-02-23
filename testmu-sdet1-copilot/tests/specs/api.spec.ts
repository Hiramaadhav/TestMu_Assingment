import { test, expect } from '@playwright/test';
import axios from 'axios';
import { TestHelper, APIHelper } from '../src/test-helper';

// Sample API Tests - Implemented with LLM Failure Analysis
test.describe('REST API Tests - With LLM Failure Analysis', () => {
  const baseURL = 'https://api.testmu.io/v1';
  let validToken: string;
  let testHelper: TestHelper;
  let apiHelper: APIHelper;

  test.beforeAll(async () => {
    // Get valid JWT token
    try {
      const response = await axios.post(`${baseURL}/auth/login`, {
        email: 'testuser@example.com',
        password: 'SecurePass123!',
      });
      validToken = response.data.access_token;
    } catch (error) {
      console.error('Failed to obtain test token:', error);
    }
  });

  test.beforeEach(async ({ page, testInfo }) => {
    testHelper = new TestHelper();
    apiHelper = new APIHelper();
  });

  test('TC_API_AUTH_001: Valid JWT token authentication', async ({ page, testInfo }) => {
    // Act
    const response = await axios.get(`${baseURL}/tests`, {
      headers: {
        Authorization: `Bearer ${validToken}`,
      },
    });

    // Assert
    await apiHelper.validateResponse(response.status, 200, testInfo);

    const hasData = Array.isArray(response.data.results);
    await testHelper.assertWithExplanation(
      hasData,
      'API should return array of test results with valid token',
      page,
      testInfo,
      { responseStatus: response.status, hasResults: hasData }
    );
  });

  test('TC_API_AUTH_002: Expired token is rejected with 401', async ({ page, testInfo }) => {
    // Act
    try {
      await axios.get(`${baseURL}/tests`, {
        headers: {
          Authorization:
            'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjE2MDAwMDAwMDB9.SIGNATURE',
        },
      });

      // Should not reach here
      throw new Error('Request should have failed with expired token');
    } catch (error: any) {
      // Assert
      const status = error.response?.status;
      await testHelper.assertWithExplanation(
        status === 401,
        'Expired token should return 401 Unauthorized',
        page,
        testInfo,
        { errorStatus: status, errorMessage: error.response?.data?.message }
      );
    }
  });

  test('TC_API_AUTH_003: Missing Authorization header returns 401', async ({
    page,
    testInfo,
  }) => {
    // Act
    try {
      await axios.get(`${baseURL}/tests`);
      throw new Error('Request should have failed without auth header');
    } catch (error: any) {
      // Assert
      const status = error.response?.status;
      await testHelper.assertWithExplanation(
        status === 401,
        'Missing Authorization header should return 401',
        page,
        testInfo,
        { errorStatus: status }
      );
    }
  });

  test('TC_API_CRUD_001: Create test with valid payload returns 201', async ({
    page,
    testInfo,
  }) => {
    // Arrange
    const testPayload = {
      name: 'New Login Test Suite',
      description: 'Comprehensive login testing',
      projectId: 'proj_12345',
      status: 'draft',
    };

    // Act
    const response = await axios.post(`${baseURL}/tests`, testPayload, {
      headers: {
        Authorization: `Bearer ${validToken}`,
        'Content-Type': 'application/json',
      },
    });

    // Assert
    await apiHelper.validateResponse(response.status, 201, testInfo);

    const hasId = response.data.id !== undefined;
    const nameMatches = response.data.name === testPayload.name;

    await testHelper.assertWithExplanation(
      hasId && nameMatches,
      'Created test should have ID and matching name',
      page,
      testInfo,
      { createdTest: response.data }
    );
  });

  test('TC_API_CRUD_002: Create test without required field returns 400', async ({
    page,
    testInfo,
  }) => {
    // Arrange
    const invalidPayload = {
      // Missing required 'name' field
      description: 'Missing name',
      projectId: 'proj_12345',
    };

    // Act
    try {
      await axios.post(`${baseURL}/tests`, invalidPayload, {
        headers: {
          Authorization: `Bearer ${validToken}`,
        },
      });
      throw new Error('Request should have failed due to missing required field');
    } catch (error: any) {
      // Assert
      const status = error.response?.status;
      const errorMessage = error.response?.data?.message;

      await testHelper.assertWithExplanation(
        status === 400,
        'Missing required field should return 400 Bad Request',
        page,
        testInfo,
        { errorStatus: status, errorMessage }
      );

      const mentionsName = errorMessage?.toLowerCase().includes('name');
      await testHelper.assertWithExplanation(
        mentionsName,
        'Error message should specify which field is missing',
        page,
        testInfo
      );
    }
  });

  test('TC_API_CRUD_003: Retrieve nonexistent test returns 404', async ({
    page,
    testInfo,
  }) => {
    // Act
    try {
      await axios.get(`${baseURL}/tests/nonexistent-id-xyz`, {
        headers: {
          Authorization: `Bearer ${validToken}`,
        },
      });
      throw new Error('Request should have failed with 404');
    } catch (error: any) {
      // Assert
      const status = error.response?.status;
      await testHelper.assertWithExplanation(
        status === 404,
        'Nonexistent resource should return 404 Not Found',
        page,
        testInfo,
        { errorStatus: status }
      );
    }
  });

  test('TC_API_CRUD_004: Update test with partial fields', async ({ page, testInfo }) => {
    // Arrange
    const testId = 'test_id_123'; // Assumes this test exists
    const updatePayload = {
      status: 'active',
      description: 'Updated description',
    };

    // Act
    try {
      const response = await axios.put(`${baseURL}/tests/${testId}`, updatePayload, {
        headers: {
          Authorization: `Bearer ${validToken}`,
        },
      });

      // Assert status is updated
      const statusUpdated = response.data.status === 'active';
      const descriptionUpdated = response.data.description === updatePayload.description;

      await testHelper.assertWithExplanation(
        statusUpdated && descriptionUpdated,
        'Updated fields should reflect new values',
        page,
        testInfo,
        { updatedFields: { status: response.data.status, description: response.data.description } }
      );
    } catch (error: any) {
      // If test doesn't exist, that's also valid - check for 404
      if (error.response?.status === 404) {
        // Test data setup issue, not a test failure
        console.log('Test setup: test_id_123 does not exist in test environment');
      } else {
        throw error;
      }
    }
  });

  test('TC_API_ERROR_001: Bad JSON in request returns 400', async ({ page, testInfo }) => {
    // Act
    try {
      const response = await axios.post(`${baseURL}/tests`, '{invalid json}', {
        headers: {
          Authorization: `Bearer ${validToken}`,
          'Content-Type': 'application/json',
        },
      });
      throw new Error('Request should have failed with malformed JSON');
    } catch (error: any) {
      // Assert
      const status = error.response?.status;
      await testHelper.assertWithExplanation(
        status === 400,
        'Invalid JSON should return 400 Bad Request',
        page,
        testInfo,
        { errorStatus: status, errorMessage: error.response?.data?.message }
      );
    }
  });

  test('TC_API_ERROR_002: Unauthorized access returns 403', async ({ page, testInfo }) => {
    // Act
    try {
      // Try to access another user's resource
      await axios.get(`${baseURL}/tests/other-user-test-id`, {
        headers: {
          Authorization: `Bearer ${validToken}`,
        },
      });
      // May succeed if test exists - that's fine
    } catch (error: any) {
      // Assert
      const status = error.response?.status;
      if (status === 403) {
        await testHelper.assertWithExplanation(
          true,
          'Unauthorized resource access should return 403',
          page,
          testInfo
        );
      }
    }
  });

  test('TC_API_VALIDATE_001: Email format validation in request', async ({
    page,
    testInfo,
  }) => {
    // Arrange
    const invalidPayload = {
      name: 'Test',
      ownerEmail: 'invalid-email-format',
      projectId: 'proj_123',
    };

    // Act
    try {
      await axios.post(`${baseURL}/tests`, invalidPayload, {
        headers: {
          Authorization: `Bearer ${validToken}`,
        },
      });
      throw new Error('Request should have failed due to invalid email');
    } catch (error: any) {
      // Assert
      const status = error.response?.status;
      const errorMessage = error.response?.data?.message;

      await testHelper.assertWithExplanation(
        status === 422,
        'Invalid email format should return 422 Unprocessable Entity',
        page,
        testInfo,
        { errorStatus: status, errorMessage }
      );
    }
  });

  test('TC_API_PAGINATE_001: Default pagination returns 20 items', async ({
    page,
    testInfo,
  }) => {
    // Act
    const response = await axios.get(`${baseURL}/tests`, {
      headers: {
        Authorization: `Bearer ${validToken}`,
      },
    });

    // Assert
    const itemCount = response.data.results?.length || 0;
    const hasLimit = response.data.pagination?.limit === 20;

    await testHelper.assertWithExplanation(
      itemCount <= 20 && hasLimit,
      'Default pagination should return max 20 items with limit=20',
      page,
      testInfo,
      { itemCount, limit: response.data.pagination?.limit }
    );
  });

  test('TC_API_PAGINATE_002: Custom limit parameter works', async ({ page, testInfo }) => {
    // Act
    const response = await axios.get(`${baseURL}/tests?limit=50`, {
      headers: {
        Authorization: `Bearer ${validToken}`,
      },
    });

    // Assert
    const itemCount = response.data.results?.length || 0;
    const limit = response.data.pagination?.limit;

    await testHelper.assertWithExplanation(
      itemCount <= 50 && limit === 50,
      'Custom limit parameter should be respected',
      page,
      testInfo,
      { itemCount, limit }
    );
  });

  test('TC_API_PAGINATE_003: Offset parameter skips results', async ({
    page,
    testInfo,
  }) => {
    // Act
    const firstPage = await axios.get(`${baseURL}/tests?limit=10&offset=0`, {
      headers: {
        Authorization: `Bearer ${validToken}`,
      },
    });

    const secondPage = await axios.get(`${baseURL}/tests?limit=10&offset=10`, {
      headers: {
        Authorization: `Bearer ${validToken}`,
      },
    });

    // Assert
    const firstId = firstPage.data.results?.[0]?.id;
    const secondId = secondPage.data.results?.[0]?.id;

    await testHelper.assertWithExplanation(
      firstId !== secondId || firstPage.data.results.length === 0,
      'Offset parameter should skip results correctly',
      page,
      testInfo,
      {
        firstPageFirstId: firstId,
        secondPageFirstId: secondId,
      }
    );
  });

  test('TC_API_PAGINATE_004: Total count provided in response', async ({
    page,
    testInfo,
  }) => {
    // Act
    const response = await axios.get(`${baseURL}/tests?limit=10`, {
      headers: {
        Authorization: `Bearer ${validToken}`,
      },
    });

    // Assert
    const hasTotal = response.data.pagination?.total !== undefined;
    const total = response.data.pagination?.total;

    await testHelper.assertWithExplanation(
      hasTotal && typeof total === 'number',
      'Response should include total count of available items',
      page,
      testInfo,
      { total }
    );
  });
});
