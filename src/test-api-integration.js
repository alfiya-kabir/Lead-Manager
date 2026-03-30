/**
 * Test script to verify API integration
 * Run this in the browser console to test frontend-backend connectivity
 */

console.log('🧪 Testing API Integration...')

const API_BASE_URL = 'https://f1ebc1fef674.ngrok-free.app'

async function testApiIntegration() {
  try {
    console.log('1. Testing health endpoint...')
    
    // Test health endpoint (through API Gateway)
    const healthResponse = await fetch(`${API_BASE_URL}/api/auth/health`)
    if (healthResponse.ok) {
      const healthData = await healthResponse.json()
      console.log('✅ Health check successful:', healthData)
    } else {
      console.log('⚠️ Health check failed:', healthResponse.status)
    }

    console.log('2. Testing tenant login...')
    
    // Test tenant login (we need to create a test tenant user first)
    const loginData = {
      email: 'admin@demo.local',
      password: 'password',
      tenantKey: 'demo'
    }
    
    const loginResponse = await fetch(`${API_BASE_URL}/api/auth/tenant/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(loginData)
    })
    
    if (loginResponse.ok) {
      const authData = await loginResponse.json()
      console.log('✅ Login successful')
      
      // Test authenticated lead API call
      console.log('3. Testing leads API with authentication...')
      
      const leadsResponse = await fetch(`${API_BASE_URL}/api/leads`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${authData.data.accessToken}`,
          'Content-Type': 'application/json'
        }
      })
      
      if (leadsResponse.ok) {
        const leadsData = await leadsResponse.json()
        console.log('✅ Leads API successful:', leadsData)
        console.log('🎉 Full API integration test completed successfully!')
        return true
      } else {
        console.log('❌ Leads API failed:', leadsResponse.status)
        console.log('Response:', await leadsResponse.text())
      }
    } else {
      const errorData = await loginResponse.text()
      console.log('❌ Login failed:', loginResponse.status)
      console.log('Response:', errorData)
    }
    
  } catch (error) {
    console.error('❌ API integration test failed:', error)
  }
  
  return false
}

// Test platform admin login
async function testPlatformLogin() {
  try {
    console.log('🔐 Testing platform admin login...')
    
    const platformLoginData = {
      email: 'platform@admin.local',
      password: 'admin123'
    }
    
    const platformResponse = await fetch(`${API_BASE_URL}/api/auth/platform/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(platformLoginData)
    })
    
    if (platformResponse.ok) {
      const authData = await platformResponse.json()
      console.log('✅ Platform login successful')
      return authData.data.accessToken
    } else {
      const errorData = await platformResponse.text()
      console.log('❌ Platform login failed:', platformResponse.status)
      console.log('Response:', errorData)
    }
  } catch (error) {
    console.error('❌ Platform login test failed:', error)
  }
  
  return null
}

// Make functions available globally for console testing
window.testApiIntegration = testApiIntegration
window.testPlatformLogin = testPlatformLogin

console.log('📋 Available test functions:')
console.log('  - testApiIntegration() - Test full tenant login and leads API')
console.log('  - testPlatformLogin() - Test platform admin login')
console.log('Run these functions in the browser console to test API connectivity')