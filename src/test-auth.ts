/**
 * Test Authentication Integration
 * This file contains manual tests to verify the authentication flow works correctly
 * Run this with: npm run dev and test in browser console
 */

import { useAuthStore } from './store/auth-store'
import { AuthService } from './services/auth-service'
import { API_CONFIG } from './lib/api-client'

// Test data
const TEST_CREDENTIALS = {
  // Platform admin credentials (if available in backend)
  platform: {
    email: 'admin@leadmgmt.com',
    password: 'admin123'
  },
  // Tenant user credentials (if available in backend)
  tenant: {
    email: 'user@tenant1.com',
    password: 'user123',
    tenantKey: 'tenant1'
  }
}

export class AuthTester {
  private authStore = useAuthStore.getState()

  async testHealthCheck() {
    console.log('🔍 Testing authentication service health...')
    try {
      const health = await AuthService.checkHealth()
      console.log('✅ Health check passed:', health)
      return true
    } catch (error) {
      console.error('❌ Health check failed:', error)
      return false
    }
  }

  async testPlatformLogin() {
    console.log('🔍 Testing platform admin login...')
    try {
      await this.authStore.login(TEST_CREDENTIALS.platform)
      const { user, isAuthenticated } = this.authStore
      
      if (isAuthenticated && user) {
        console.log('✅ Platform login successful:', {
          username: user.username,
          email: user.email,
          userType: user.userType
        })
        return true
      } else {
        console.error('❌ Platform login failed: No user data')
        return false
      }
    } catch (error) {
      console.error('❌ Platform login failed:', error)
      return false
    }
  }

  async testTenantLogin() {
    console.log('🔍 Testing tenant user login...')
    try {
      await this.authStore.login(TEST_CREDENTIALS.tenant)
      const { user, isAuthenticated } = this.authStore
      
      if (isAuthenticated && user) {
        console.log('✅ Tenant login successful:', {
          username: user.username,
          email: user.email,
          userType: user.userType,
          tenantKey: user.tenantKey
        })
        return true
      } else {
        console.error('❌ Tenant login failed: No user data')
        return false
      }
    } catch (error) {
      console.error('❌ Tenant login failed:', error)
      return false
    }
  }

  async testTokenRefresh() {
    console.log('🔍 Testing token refresh...')
    try {
      await this.authStore.refreshTokens()
      const { accessToken, isAuthenticated } = this.authStore
      
      if (isAuthenticated && accessToken) {
        console.log('✅ Token refresh successful')
        return true
      } else {
        console.error('❌ Token refresh failed: No valid token')
        return false
      }
    } catch (error) {
      console.error('❌ Token refresh failed:', error)
      return false
    }
  }

  async testLogout() {
    console.log('🔍 Testing logout...')
    try {
      await this.authStore.logout()
      const { user, isAuthenticated, accessToken } = this.authStore
      
      if (!isAuthenticated && !user && !accessToken) {
        console.log('✅ Logout successful')
        return true
      } else {
        console.error('❌ Logout failed: User data still present')
        return false
      }
    } catch (error) {
      console.error('❌ Logout failed:', error)
      return false
    }
  }

  async testTokenValidation() {
    console.log('🔍 Testing token validation...')
    const token = localStorage.getItem('access_token')
    
    if (!token) {
      console.log('ℹ️  No token found to validate')
      return true
    }

    const isValid = AuthService.validateTokenFormat(token)
    const isExpired = AuthService.isTokenExpired(token)
    const userFromToken = AuthService.extractUserFromToken(token)

    console.log('🔍 Token validation results:', {
      isValidFormat: isValid,
      isExpired: isExpired,
      userFromToken: userFromToken
    })

    return isValid
  }

  async runAllTests() {
    console.log('🚀 Starting authentication integration tests...')
    console.log('📍 API Base URL:', API_CONFIG.BASE_URL)
    
    const results = {
      health: await this.testHealthCheck(),
      tokenValidation: await this.testTokenValidation(),
      platformLogin: false,
      tenantLogin: false,
      tokenRefresh: false,
      logout: false
    }

    // Only test login if health check passes
    if (results.health) {
      // Test platform login
      results.platformLogin = await this.testPlatformLogin()
      
      // Test token refresh if logged in
      if (results.platformLogin) {
        results.tokenRefresh = await this.testTokenRefresh()
        results.logout = await this.testLogout()
      }

      // Test tenant login (separate test)
      results.tenantLogin = await this.testTenantLogin()
      
      // Clean up after tenant login test
      if (results.tenantLogin) {
        await this.testLogout()
      }
    }

    console.log('📊 Test Results Summary:', results)
    
    const passedTests = Object.values(results).filter(Boolean).length
    const totalTests = Object.keys(results).length
    
    console.log(`✨ Tests completed: ${passedTests}/${totalTests} passed`)
    
    if (passedTests === totalTests) {
      console.log('🎉 All authentication tests passed!')
    } else {
      console.log('⚠️  Some authentication tests failed. Check the logs above.')
    }

    return results
  }
}

// Make available globally for browser console testing
if (typeof window !== 'undefined') {
  const tester = new AuthTester()
  ;(window as any).AuthTester = AuthTester
  ;(window as any).runAuthTests = async () => await tester.runAllTests()
  
  console.log('🧪 Auth testing utilities loaded!')
  console.log('Run: runAuthTests() in console to test authentication flow')
}

export default AuthTester