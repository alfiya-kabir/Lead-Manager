/**
 * Test Authentication Fix
 * Verifies the complete authentication flow works correctly
 */

const API_BASE_URL = 'https://f1ebc1fef674.ngrok-free.app'

interface AuthResponse {
  success: boolean
  data: {
    accessToken: string
    refreshToken: string
    sessionId: string
    expiresIn: number
    user: {
      id: number
      username: string
      email: string
      userType: string
      tenantId?: number
      tenantKey?: string
    }
  }
  message?: string
}

async function testPlatformLogin() {
  console.log('=== TESTING PLATFORM LOGIN ===')
  
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/platform/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'admin@platform.com',
        password: 'admin123'
      })
    })
    
    console.log('Login response status:', response.status)
    console.log('Login response headers:', [...response.headers.entries()])
    
    if (!response.ok) {
      const errorText = await response.text()
      console.error('Login failed with status:', response.status)
      console.error('Error response:', errorText)
      return null
    }
    
    const authData: AuthResponse = await response.json()
    console.log('Login successful:', {
      hasAccessToken: !!authData.data?.accessToken,
      hasRefreshToken: !!authData.data?.refreshToken,
      userType: authData.data?.user?.userType,
      userEmail: authData.data?.user?.email
    })
    
    return authData
  } catch (error) {
    console.error('Login request failed:', error)
    return null
  }
}

async function testProtectedEndpoint(accessToken: string) {
  console.log('=== TESTING PROTECTED ENDPOINT ===')
  
  try {
    const response = await fetch(`${API_BASE_URL}/api/platform-admin/templates?size=10&sortBy=updatedAt&sortDirection=desc`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`
      }
    })
    
    console.log('Protected endpoint response status:', response.status)
    console.log('Protected endpoint response headers:', [...response.headers.entries()])
    
    if (!response.ok) {
      const errorText = await response.text()
      console.error('Protected endpoint failed with status:', response.status)
      console.error('Error response:', errorText)
      return false
    }
    
    const data = await response.json()
    console.log('Protected endpoint successful:', {
      success: data.success,
      hasContent: !!data.data?.content,
      contentLength: data.data?.content?.length || 0
    })
    
    return true
  } catch (error) {
    console.error('Protected endpoint request failed:', error)
    return false
  }
}

async function testHealthCheck() {
  console.log('=== TESTING HEALTH CHECK ===')
  
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/health`)
    console.log('Health check status:', response.status)
    
    if (response.ok) {
      const data = await response.json()
      console.log('Health check response:', data)
      return true
    }
    return false
  } catch (error) {
    console.error('Health check failed:', error)
    return false
  }
}

async function runAuthTests() {
  console.log('🔄 Starting authentication flow tests...')
  console.log('Backend URL:', API_BASE_URL)
  
  // Test 1: Health check
  const healthOk = await testHealthCheck()
  if (!healthOk) {
    console.error('❌ Health check failed - backend may not be running')
    return
  }
  console.log('✅ Health check passed')
  
  // Test 2: Platform login
  const authResponse = await testPlatformLogin()
  if (!authResponse) {
    console.error('❌ Platform login failed')
    return
  }
  console.log('✅ Platform login passed')
  
  // Test 3: Protected endpoint access
  const protectedOk = await testProtectedEndpoint(authResponse.data.accessToken)
  if (!protectedOk) {
    console.error('❌ Protected endpoint access failed')
    return
  }
  console.log('✅ Protected endpoint access passed')
  
  console.log('🎉 All authentication tests passed!')
  console.log('=== SUMMARY ===')
  console.log('✅ Backend health check')
  console.log('✅ Platform admin login')  
  console.log('✅ JWT token authentication')
  console.log('✅ Platform admin endpoint access')
}

// Run the tests
if (typeof window === 'undefined') {
  // Node.js environment
  runAuthTests()
} else {
  // Browser environment - attach to window for manual testing
  ;(window as any).testAuth = runAuthTests
  console.log('Authentication test function attached to window.testAuth()')
}

export { runAuthTests }