/**
 * Test Authentication Fix
 * Tests the complete authentication flow: login -> token storage -> API requests
 */

const BASE_URL = 'https://f1ebc1fef674.ngrok-free.app'

// Step 1: Test login
async function testLogin() {
  console.log('=== Testing Login ===')
  
  const loginResponse = await fetch(`${BASE_URL}/api/auth/platform/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      email: 'admin@platform.com',
      password: 'admin123'
    })
  })
  
  if (!loginResponse.ok) {
    throw new Error(`Login failed: ${loginResponse.status}`)
  }
  
  const loginData = await loginResponse.json()
  console.log('Login successful:', {
    hasData: !!loginData.data,
    hasAccessToken: !!loginData.data?.accessToken,
    hasRefreshToken: !!loginData.data?.refreshToken,
    userEmail: loginData.data?.user?.email,
    userType: loginData.data?.user?.userType
  })
  
  return loginData.data
}

// Step 2: Test API call with token
async function testApiCall(accessToken) {
  console.log('=== Testing API Call with Token ===')
  
  const apiResponse = await fetch(`${BASE_URL}/api/platform-admin/templates`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`
    }
  })
  
  console.log('API Response:', {
    status: apiResponse.status,
    statusText: apiResponse.statusText,
    headers: Object.fromEntries(apiResponse.headers.entries())
  })
  
  if (!apiResponse.ok) {
    const errorText = await apiResponse.text()
    console.error('API Error Response:', errorText)
    throw new Error(`API call failed: ${apiResponse.status} - ${errorText}`)
  }
  
  const apiData = await apiResponse.json()
  console.log('API call successful:', {
    success: apiData.success,
    dataType: typeof apiData.data,
    dataLength: Array.isArray(apiData.data) ? apiData.data.length : 'not array'
  })
  
  return apiData
}

// Step 3: Test token validation
async function testTokenValidation(accessToken) {
  console.log('=== Testing Token Validation ===')
  
  try {
    // Decode JWT payload
    const tokenParts = accessToken.split('.')
    if (tokenParts.length !== 3) {
      throw new Error('Invalid JWT format')
    }
    
    const payload = JSON.parse(atob(tokenParts[1]))
    console.log('Token payload:', {
      userId: payload.userId || payload.sub,
      email: payload.email,
      userType: payload.userType,
      exp: new Date(payload.exp * 1000).toISOString(),
      isExpired: Date.now() >= payload.exp * 1000
    })
    
    return payload
  } catch (error) {
    console.error('Token validation failed:', error)
    throw error
  }
}

// Main test function
async function runAuthTest() {
  try {
    console.log('Starting authentication flow test...')
    
    // Step 1: Login
    const authData = await testLogin()
    
    // Step 2: Validate token
    await testTokenValidation(authData.accessToken)
    
    // Step 3: Test API call
    await testApiCall(authData.accessToken)
    
    console.log('\n✅ ALL TESTS PASSED - Authentication flow is working!')
    
  } catch (error) {
    console.error('\n❌ TEST FAILED:', error.message)
    console.error('Full error:', error)
  }
}

// Run the test
runAuthTest()