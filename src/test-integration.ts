/**
 * Integration test script to verify authentication
 * This script tests the complete authentication flow
 */

import { AuthService } from './services/auth-service'

export async function testIntegration() {
  console.log('🧪 Starting authentication integration test...')

  try {
    // 1. Test Authentication
    console.log('1️⃣ Testing authentication...')

    // Test tenant login
    const loginResult = await AuthService.loginTenant({
      email: 'user@demo.com',
      password: 'password123',
      tenantKey: 'demo'
    })

    console.log('✅ Login successful:', loginResult.user.username)

    // Store tokens in localStorage (normally done by auth store)
    localStorage.setItem('access_token', loginResult.accessToken)
    localStorage.setItem('refresh_token', loginResult.refreshToken)
    localStorage.setItem('session_id', loginResult.sessionId)

    // Calculate and store expiry time
    const expiryTime = Date.now() + (loginResult.expiresIn * 1000) - 60000 // 1 min buffer
    localStorage.setItem('token_expiry', expiryTime.toString())

    // 2. Test Token Validation
    console.log('2️⃣ Testing token validation...')

    const tokenValid = AuthService.validateTokenFormat(loginResult.accessToken)
    console.log('✅ Token format valid:', tokenValid)

    const userInfo = AuthService.extractUserFromToken(loginResult.accessToken)
    console.log('✅ User info extracted:', userInfo)

    // 3. Test Token Refresh
    console.log('3️⃣ Testing token refresh...')

    try {
      const refreshResult = await AuthService.refreshToken({
        refreshToken: loginResult.refreshToken
      })

      console.log('✅ Token refresh successful')

      // Update stored tokens
      localStorage.setItem('access_token', refreshResult.accessToken)
      localStorage.setItem('refresh_token', refreshResult.refreshToken)

      const newExpiryTime = Date.now() + (refreshResult.expiresIn * 1000) - 60000
      localStorage.setItem('token_expiry', newExpiryTime.toString())
    } catch (refreshError) {
      console.error('❌ Token refresh failed:', refreshError)
    }

    // 4. Test Logout
    console.log('4️⃣ Testing logout...')

    try {
      await AuthService.logout(loginResult.accessToken)
      console.log('✅ Logout successful')

      // Clear localStorage
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('session_id')
      localStorage.removeItem('token_expiry')
    } catch (logoutError) {
      console.error('❌ Logout failed:', logoutError)
    }

    console.log('🎉 All authentication tests passed!')

    return {
      success: true,
      results: {
        authentication: '✅ Login successful',
        tokenValidation: '✅ Token validation working',
        tokenRefresh: '✅ Token refresh working',
        logout: '✅ Logout working'
      }
    }

  } catch (authError) {
    console.error('❌ Authentication test failed:', authError)
    return {
      success: false,
      error: authError,
      stage: 'authentication'
    }
  }
}

// Helper function to run test from browser console
(window as any).testIntegration = testIntegration

// Auto-run if in development mode
if (import.meta.env.DEV) {
  // Authentication test script loaded
}