/**
 * Direct Backend Test
 * Test calling Platform Admin Service directly to verify it's working
 */

// Test direct call to Platform Admin Service (bypassing Gateway)
const PLATFORM_ADMIN_URL = 'http://localhost:8082'

async function testDirectBackendCall(accessToken) {
  console.log('=== Testing Direct Backend Call ===')
  
  const apiResponse = await fetch(`${PLATFORM_ADMIN_URL}/api/platform-admin/templates`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
      // Add user context headers that Gateway would normally add
      'X-User-ID': 'admin',
      'X-User-Email': 'admin@platform.com',
      'X-User-Type': 'PLATFORM_USER'
    }
  })
  
  console.log('Direct API Response:', {
    status: apiResponse.status,
    statusText: apiResponse.statusText,
    headers: Object.fromEntries(apiResponse.headers.entries())
  })
  
  if (!apiResponse.ok) {
    const errorText = await apiResponse.text()
    console.error('Direct API Error Response:', errorText)
    return
  }
  
  const apiData = await apiResponse.json()
  console.log('Direct API call successful:', {
    success: apiData.success,
    dataType: typeof apiData.data,
    dataLength: Array.isArray(apiData.data) ? apiData.data.length : 'not array'
  })
  
  return apiData
}

// Get token from previous test
async function getToken() {
  console.log('=== Getting Auth Token ===')
  
  const loginResponse = await fetch('https://f1ebc1fef674.ngrok-free.app/api/auth/platform/login', {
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
  return loginData.data.accessToken
}

// Main test
async function runDirectTest() {
  try {
    console.log('Testing direct backend communication...')
    
    const token = await getToken()
    await testDirectBackendCall(token)
    
    console.log('\n✅ DIRECT BACKEND TEST COMPLETE')
    
  } catch (error) {
    console.error('\n❌ DIRECT TEST FAILED:', error.message)
    console.error('Full error:', error)
  }
}

runDirectTest()