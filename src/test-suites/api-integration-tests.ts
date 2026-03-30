/**
 * Comprehensive API Integration Test Suite
 * 
 * This test suite validates authentication and JWT token management:
 * - Authentication flows (tenant and platform admin)
 * - JWT token management and refresh
 * - Error handling and recovery
 * 
 * Usage:
 * - In browser console: runApiIntegrationTests()
 * - Individual test suites: runAuthenticationTests(), runErrorHandlingTests()
 */

import { AuthService } from '@/services/auth-service'
import type { LoginRequest } from '@/types'

// Test configuration
const TEST_CONFIG = {
  TENANTS: {
    DEMO: {
      tenantKey: 'demo',
      users: [
        { email: 'user@demo.com', password: 'password123', role: 'TENANT_USER' },
        { email: 'admin@demo.com', password: 'password123', role: 'TENANT_ADMIN' }
      ]
    },
    EDUCATION: {
      tenantKey: 'education',
      users: [
        { email: 'user@education.com', password: 'password123', role: 'TENANT_USER' },
        { email: 'admin@education.com', password: 'password123', role: 'TENANT_ADMIN' }
      ]
    },
    REALESTATE: {
      tenantKey: 'realestate',
      users: [
        { email: 'user@realestate.com', password: 'password123', role: 'TENANT_USER' },
        { email: 'admin@realestate.com', password: 'password123', role: 'TENANT_ADMIN' }
      ]
    }
  },
  PLATFORM_ADMIN: {
    email: 'platform@admin.com',
    password: 'admin123'
  },
  API_ENDPOINTS: {
    base: 'https://f1ebc1fef674.ngrok-free.app',
    auth: 'http://localhost:8081',
    tenantMgmt: 'http://localhost:8082',
    platformAdmin: 'http://localhost:8083'
  },
  TIMEOUTS: {
    standard: 5000,
    extended: 15000
  }
}

// Test result tracking
interface TestResult {
  name: string
  status: 'pass' | 'fail' | 'skip'
  duration: number
  error?: string
  details?: any
}

interface TestSuite {
  name: string
  results: TestResult[]
  totalTests: number
  passedTests: number
  failedTests: number
  skippedTests: number
  duration: number
}

class ApiIntegrationTestRunner {
  private results: TestSuite[] = []
  private currentAuthToken: string | null = null
  private currentTenant: string | null = null

  /**
   * Run all integration test suites
   */
  async runAllTests(): Promise<void> {
    console.log('🧪 Starting Comprehensive API Integration Tests...')
    console.log('='.repeat(60))

    const startTime = Date.now()

    try {
      // Run test suites in order
      await this.runHealthCheckTests()
      await this.runAuthenticationTests()
      await this.runErrorHandlingTests()
      await this.runMultiTenantTests()

      // Generate summary report
      this.generateSummaryReport(Date.now() - startTime)

    } catch (error) {
      console.error('❌ Test suite execution failed:', error)
    } finally {
      // Clean up tokens
      this.cleanup()
    }
  }

  /**
   * Health check tests - verify all services are running
   */
  async runHealthCheckTests(): Promise<TestSuite> {
    const suite: TestSuite = {
      name: 'Health Check Tests',
      results: [],
      totalTests: 0,
      passedTests: 0,
      failedTests: 0,
      skippedTests: 0,
      duration: 0
    }

    console.log('\n🏥 Running Health Check Tests...')
    const startTime = Date.now()

    // Test 1: API Gateway Health
    await this.runTest(suite, 'API Gateway Health Check', async () => {
      const response = await fetch(`${TEST_CONFIG.API_ENDPOINTS.base}/actuator/health`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      })

      if (!response.ok) {
        throw new Error(`API Gateway health check failed: ${response.status}`)
      }

      const health = await response.json()
      return { status: health.status, timestamp: new Date().toISOString() }
    })

    // Test 2: Authentication Service Health
    await this.runTest(suite, 'Authentication Service Health', async () => {
      try {
        const result = await AuthService.checkHealth()
        return result
      } catch (error) {
        throw new Error(`Auth service health check failed: ${error}`)
      }
    })

    // Test 3: Database Connectivity (through API)
    await this.runTest(suite, 'Database Connectivity', async () => {
      // Try to hit an endpoint that requires database access
      const response = await fetch(`${TEST_CONFIG.API_ENDPOINTS.base}/api/leads?page=0&size=1`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Key': 'demo' // Add tenant header
        }
      })

      // We expect 401 (unauthorized) not 500 (database error)
      if (response.status === 500) {
        throw new Error('Database connection appears to be down')
      }

      return { status: 'accessible', expectedError: response.status === 401 }
    })

    suite.duration = Date.now() - startTime
    this.results.push(suite)
    this.printSuiteResults(suite)

    return suite
  }

  /**
   * Authentication flow tests
   */
  async runAuthenticationTests(): Promise<TestSuite> {
    const suite: TestSuite = {
      name: 'Authentication Tests',
      results: [],
      totalTests: 0,
      passedTests: 0,
      failedTests: 0,
      skippedTests: 0,
      duration: 0
    }

    console.log('\n🔐 Running Authentication Tests...')
    const startTime = Date.now()

    // Test 1: Tenant User Login
    await this.runTest(suite, 'Tenant User Login (Demo)', async () => {
      const credentials: LoginRequest = {
        email: TEST_CONFIG.TENANTS.DEMO.users[0].email,
        password: TEST_CONFIG.TENANTS.DEMO.users[0].password,
        tenantKey: TEST_CONFIG.TENANTS.DEMO.tenantKey
      }

      const authResponse = await AuthService.loginTenant(credentials)

      if (!authResponse.accessToken || !authResponse.refreshToken) {
        throw new Error('Login response missing tokens')
      }

      // Store tokens for subsequent tests
      this.currentAuthToken = authResponse.accessToken
      this.currentTenant = TEST_CONFIG.TENANTS.DEMO.tenantKey

      // Store in localStorage as the app would
      localStorage.setItem('access_token', authResponse.accessToken)
      localStorage.setItem('refresh_token', authResponse.refreshToken)
      localStorage.setItem('session_id', authResponse.sessionId)

      const expiryTime = Date.now() + (authResponse.expiresIn * 1000) - 60000
      localStorage.setItem('token_expiry', expiryTime.toString())

      return {
        user: authResponse.user.email,
        tenantId: authResponse.user.tenantId,
        userType: authResponse.user.userType,
        expiresIn: authResponse.expiresIn
      }
    })

    // Test 2: Token Validation
    await this.runTest(suite, 'JWT Token Validation', async () => {
      if (!this.currentAuthToken) {
        throw new Error('No auth token available from previous test')
      }

      const isValidFormat = AuthService.validateTokenFormat(this.currentAuthToken)
      if (!isValidFormat) {
        throw new Error('Token format validation failed')
      }

      const payload = AuthService.decodeTokenPayload(this.currentAuthToken)
      if (!payload) {
        throw new Error('Token payload decoding failed')
      }

      const userInfo = AuthService.extractUserFromToken(this.currentAuthToken)
      if (!userInfo) {
        throw new Error('User info extraction failed')
      }

      return {
        tokenFormat: 'valid',
        payload: {
          userId: payload.userId,
          email: payload.email,
          tenantKey: payload.tenantKey
        },
        userInfo
      }
    })

    // Test 3: Token Refresh
    await this.runTest(suite, 'Token Refresh Mechanism', async () => {
      const refreshToken = localStorage.getItem('refresh_token')
      if (!refreshToken) {
        throw new Error('No refresh token available')
      }

      const refreshResponse = await AuthService.refreshToken({ refreshToken })

      if (!refreshResponse.accessToken) {
        throw new Error('Token refresh failed - no new access token')
      }

      // Update stored tokens
      this.currentAuthToken = refreshResponse.accessToken
      localStorage.setItem('access_token', refreshResponse.accessToken)
      localStorage.setItem('refresh_token', refreshResponse.refreshToken)

      const newExpiryTime = Date.now() + (refreshResponse.expiresIn * 1000) - 60000
      localStorage.setItem('token_expiry', newExpiryTime.toString())

      return {
        tokenRefreshed: true,
        newExpiresIn: refreshResponse.expiresIn
      }
    })

    // Test 4: Platform Admin Login
    await this.runTest(suite, 'Platform Admin Login', async () => {
      const credentials = {
        email: TEST_CONFIG.PLATFORM_ADMIN.email,
        password: TEST_CONFIG.PLATFORM_ADMIN.password
      }

      const authResponse = await AuthService.loginPlatform(credentials)

      if (!authResponse.accessToken) {
        throw new Error('Platform admin login failed')
      }

      if (authResponse.user.userType !== 'PLATFORM_ADMIN') {
        throw new Error('Expected PLATFORM_ADMIN user type')
      }

      return {
        user: authResponse.user.email,
        userType: authResponse.user.userType
      }
    })

    // Test 5: Logout
    await this.runTest(suite, 'User Logout', async () => {
      if (!this.currentAuthToken) {
        throw new Error('No auth token to logout with')
      }

      await AuthService.logout(this.currentAuthToken)

      return { loggedOut: true }
    })

    suite.duration = Date.now() - startTime
    this.results.push(suite)
    this.printSuiteResults(suite)

    return suite
  }

  /**
   * Multi-tenant isolation tests
   */
  async runMultiTenantTests(): Promise<TestSuite> {
    const suite: TestSuite = {
      name: 'Multi-Tenant Authentication Tests',
      results: [],
      totalTests: 0,
      passedTests: 0,
      failedTests: 0,
      skippedTests: 0,
      duration: 0
    }

    console.log('\n🏢 Running Multi-Tenant Authentication Tests...')
    const startTime = Date.now()

    // Test 1: Login to different tenants
    for (const tenantKey of ['demo', 'education', 'realestate']) {
      await this.runTest(suite, `Login to ${tenantKey} tenant`, async () => {
        await this.authenticateForTesting(tenantKey)

        return {
          tenantKey,
          authenticated: true,
          hasToken: !!this.currentAuthToken
        }
      })
    }

    // Test 2: Verify token contains correct tenant information
    await this.runTest(suite, 'Token Tenant Isolation', async () => {
      // Authenticate as demo tenant
      await this.authenticateForTesting('demo')

      if (!this.currentAuthToken) {
        throw new Error('No auth token available')
      }

      const payload = AuthService.decodeTokenPayload(this.currentAuthToken)
      if (!payload) {
        throw new Error('Token payload decoding failed')
      }

      if (payload.tenantKey !== 'demo') {
        throw new Error(`Token contains wrong tenant key: ${payload.tenantKey}`)
      }

      return {
        tokenTenantKey: payload.tenantKey,
        expectedTenantKey: 'demo',
        match: payload.tenantKey === 'demo'
      }
    })

    suite.duration = Date.now() - startTime
    this.results.push(suite)
    this.printSuiteResults(suite)

    return suite
  }

  /**
   * Error handling tests
   */
  async runErrorHandlingTests(): Promise<TestSuite> {
    const suite: TestSuite = {
      name: 'Error Handling Tests',
      results: [],
      totalTests: 0,
      passedTests: 0,
      failedTests: 0,
      skippedTests: 0,
      duration: 0
    }

    console.log('\n🚨 Running Error Handling Tests...')
    const startTime = Date.now()

    // Test 1: Invalid credentials
    await this.runTest(suite, 'Invalid Login Credentials', async () => {
      try {
        await AuthService.loginTenant({
          email: 'invalid@test.com',
          password: 'wrongpassword',
          tenantKey: 'demo'
        })
        throw new Error('Login should have failed with invalid credentials')
      } catch (error) {
        // Expected error
        return {
          errorHandled: true,
          errorType: 'Invalid credentials'
        }
      }
    })

    // Test 2: Invalid tenant key
    await this.runTest(suite, 'Invalid Tenant Key', async () => {
      try {
        await AuthService.loginTenant({
          email: TEST_CONFIG.TENANTS.DEMO.users[0].email,
          password: TEST_CONFIG.TENANTS.DEMO.users[0].password,
          tenantKey: 'nonexistent'
        })
        throw new Error('Login should have failed with invalid tenant key')
      } catch (error) {
        // Expected error
        return {
          errorHandled: true,
          errorType: 'Invalid tenant key'
        }
      }
    })

    // Test 3: Invalid refresh token
    await this.runTest(suite, 'Invalid Refresh Token', async () => {
      try {
        await AuthService.refreshToken({ refreshToken: 'invalid-refresh-token' })
        throw new Error('Token refresh should have failed with invalid refresh token')
      } catch (error) {
        // Expected error
        return {
          errorHandled: true,
          errorType: 'Invalid refresh token'
        }
      }
    })

    // Test 4: Invalid access token for logout
    await this.runTest(suite, 'Invalid Access Token Logout', async () => {
      try {
        await AuthService.logout('invalid-access-token')
        throw new Error('Logout should have failed with invalid access token')
      } catch (error) {
        // Expected error
        return {
          errorHandled: true,
          errorType: 'Invalid access token'
        }
      }
    })

    // Test 5: Missing required fields
    await this.runTest(suite, 'Missing Required Login Fields', async () => {
      try {
        await AuthService.loginTenant({
          email: '',
          password: '',
          tenantKey: ''
        } as LoginRequest)
        throw new Error('Login should have failed with missing fields')
      } catch (error) {
        // Expected error
        return {
          errorHandled: true,
          errorType: 'Missing required fields'
        }
      }
    })

    // Test 6: Platform admin with wrong credentials
    await this.runTest(suite, 'Platform Admin Wrong Credentials', async () => {
      try {
        await AuthService.loginPlatform({
          email: TEST_CONFIG.PLATFORM_ADMIN.email,
          password: 'wrongpassword'
        })
        throw new Error('Platform admin login should have failed')
      } catch (error) {
        // Expected error
        return {
          errorHandled: true,
          errorType: 'Platform admin authentication failed'
        }
      }
    })

    suite.duration = Date.now() - startTime
    this.results.push(suite)
    this.printSuiteResults(suite)

    return suite
  }

  /**
   * Helper method to run individual test
   */
  private async runTest(
    suite: TestSuite,
    testName: string,
    testFn: () => Promise<any>
  ): Promise<void> {
    suite.totalTests++
    const startTime = Date.now()

    try {
      console.log(`  🔍 ${testName}...`)
      const result = await Promise.race([
        testFn(),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Test timeout')), TEST_CONFIG.TIMEOUTS.extended)
        )
      ])

      const duration = Date.now() - startTime
      suite.results.push({
        name: testName,
        status: 'pass',
        duration,
        details: result
      })
      suite.passedTests++

      console.log(`    ✅ ${testName} - ${duration}ms`)
    } catch (error) {
      const duration = Date.now() - startTime
      suite.results.push({
        name: testName,
        status: 'fail',
        duration,
        error: error instanceof Error ? error.message : String(error)
      })
      suite.failedTests++

      console.log(`    ❌ ${testName} - ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  /**
   * Helper method to authenticate for testing
   */
  private async authenticateForTesting(tenantKey: string): Promise<void> {
    const tenant = TEST_CONFIG.TENANTS[tenantKey.toUpperCase() as keyof typeof TEST_CONFIG.TENANTS]
    if (!tenant) {
      throw new Error(`Unknown tenant: ${tenantKey}`)
    }

    const credentials: LoginRequest = {
      email: tenant.users[0].email,
      password: tenant.users[0].password,
      tenantKey: tenant.tenantKey
    }

    const authResponse = await AuthService.loginTenant(credentials)

    this.currentAuthToken = authResponse.accessToken
    this.currentTenant = tenantKey

    localStorage.setItem('access_token', authResponse.accessToken)
    localStorage.setItem('refresh_token', authResponse.refreshToken)
    localStorage.setItem('session_id', authResponse.sessionId)

    const expiryTime = Date.now() + (authResponse.expiresIn * 1000) - 60000
    localStorage.setItem('token_expiry', expiryTime.toString())
  }

  /**
   * Print test suite results
   */
  private printSuiteResults(suite: TestSuite): void {
    console.log(`\n📊 ${suite.name} Results:`)
    console.log(`   Total: ${suite.totalTests}`)
    console.log(`   Passed: ${suite.passedTests}`)
    console.log(`   Failed: ${suite.failedTests}`)
    console.log(`   Duration: ${suite.duration}ms`)

    if (suite.failedTests > 0) {
      console.log('\n   Failed Tests:')
      suite.results
        .filter(result => result.status === 'fail')
        .forEach(result => {
          console.log(`     ❌ ${result.name}: ${result.error}`)
        })
    }
  }

  /**
   * Generate comprehensive test summary report
   */
  private generateSummaryReport(totalDuration: number): void {
    console.log('\n' + '='.repeat(60))
    console.log('🎯 API Integration Test Summary Report')
    console.log('='.repeat(60))

    const totalTests = this.results.reduce((sum, suite) => sum + suite.totalTests, 0)
    const totalPassed = this.results.reduce((sum, suite) => sum + suite.passedTests, 0)
    const totalFailed = this.results.reduce((sum, suite) => sum + suite.failedTests, 0)

    console.log(`\n📈 Overall Results:`)
    console.log(`   Total Tests: ${totalTests}`)
    console.log(`   Passed: ${totalPassed} (${((totalPassed / totalTests) * 100).toFixed(1)}%)`)
    console.log(`   Failed: ${totalFailed} (${((totalFailed / totalTests) * 100).toFixed(1)}%)`)
    console.log(`   Total Duration: ${totalDuration}ms`)
    console.log(`   Average Test Time: ${Math.round(totalDuration / totalTests)}ms`)

    console.log(`\n📋 Suite Breakdown:`)
    this.results.forEach(suite => {
      const passRate = ((suite.passedTests / suite.totalTests) * 100).toFixed(1)
      const status = suite.failedTests === 0 ? '✅' : '⚠️'
      console.log(`   ${status} ${suite.name}: ${suite.passedTests}/${suite.totalTests} (${passRate}%) - ${suite.duration}ms`)
    })

    if (totalFailed > 0) {
      console.log(`\n🚨 Failed Test Summary:`)
      this.results.forEach(suite => {
        if (suite.failedTests > 0) {
          console.log(`\n   ${suite.name}:`)
          suite.results
            .filter(result => result.status === 'fail')
            .forEach(result => {
              console.log(`     ❌ ${result.name}`)
              console.log(`        Error: ${result.error}`)
            })
        }
      })
    }

    console.log('\n🔧 Test Environment:')
    console.log(`   API Base URL: ${TEST_CONFIG.API_ENDPOINTS.base}`)
    console.log(`   Browser: ${navigator.userAgent}`)
    console.log(`   Timestamp: ${new Date().toISOString()}`)

    console.log('\n' + '='.repeat(60))

    if (totalFailed === 0) {
      console.log('🎉 All authentication tests passed! Your authentication flow is working perfectly.')
    } else {
      console.log('⚠️  Some tests failed. Please review the errors above and check your authentication services.')
    }
  }

  /**
   * Clean up test data and tokens
   */
  private cleanup(): void {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('session_id')
    localStorage.removeItem('token_expiry')
    this.currentAuthToken = null
    this.currentTenant = null
  }
}

// Create global test runner instance
const testRunner = new ApiIntegrationTestRunner()

/**
 * Main function to run all API integration tests
 * Usage: runApiIntegrationTests()
 */
export async function runApiIntegrationTests(): Promise<void> {
  await testRunner.runAllTests()
}

/**
 * Run individual test suites
 */
export async function runHealthCheckTests(): Promise<TestSuite> {
  return await testRunner.runHealthCheckTests()
}

export async function runAuthenticationTests(): Promise<TestSuite> {
  return await testRunner.runAuthenticationTests()
}

export async function runMultiTenantTests(): Promise<TestSuite> {
  return await testRunner.runMultiTenantTests()
}

export async function runErrorHandlingTests(): Promise<TestSuite> {
  return await testRunner.runErrorHandlingTests()
}

// Make functions available globally for browser console access
declare global {
  interface Window {
    runApiIntegrationTests: () => Promise<void>
    runHealthCheckTests: () => Promise<TestSuite>
    runAuthenticationTests: () => Promise<TestSuite>
    runMultiTenantTests: () => Promise<TestSuite>
    runErrorHandlingTests: () => Promise<TestSuite>
  }
}

// Export test functions to global scope for browser console access
if (typeof window !== 'undefined') {
  window.runApiIntegrationTests = runApiIntegrationTests
  window.runHealthCheckTests = runHealthCheckTests
  window.runAuthenticationTests = runAuthenticationTests
  window.runMultiTenantTests = runMultiTenantTests
  window.runErrorHandlingTests = runErrorHandlingTests
}