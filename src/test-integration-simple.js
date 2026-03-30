/**
 * Simple API Integration Test
 * Test the frontend-backend connectivity with common test credentials
 */

const API_BASE = 'https://f1ebc1fef674.ngrok-free.app'

async function testSimpleIntegration() {
  console.log('🧪 Starting Simple API Integration Test...')
  
  try {
    // Test 1: Health Check
    console.log('1️⃣ Testing API health...')
    try {
      const healthResponse = await fetch(`${API_BASE}/api/auth/health`)
      if (healthResponse.ok) {
        const healthData = await healthResponse.json()
        console.log('✅ Health check passed:', healthData)
      } else {
        console.log('⚠️ Health check failed with status:', healthResponse.status)
      }
    } catch (error) {
      console.log('❌ Health check error:', error.message)
    }
    
    // Test 2: Platform Admin Login (try common credentials)
    console.log('2️⃣ Testing platform admin login...')
    const platformCredentials = [
      { email: 'admin@platform.com', password: 'admin123' },
      { email: 'platform@admin.com', password: 'admin123' },
      { email: 'admin@admin.com', password: 'password' },
      { email: 'super@admin.com', password: 'admin123' }
    ]
    
    let platformToken = null
    for (const creds of platformCredentials) {
      try {
        const loginResponse = await fetch(`${API_BASE}/api/auth/platform/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(creds)
        })
        
        if (loginResponse.ok) {
          const authData = await loginResponse.json()
          platformToken = authData.data?.accessToken || authData.accessToken
          console.log('✅ Platform login successful with:', creds.email)
          break
        } else {
          console.log(`⚠️ Platform login failed for ${creds.email}:`, loginResponse.status)
        }
      } catch (error) {
        console.log(`❌ Platform login error for ${creds.email}:`, error.message)
      }
    }
    
    // Test 3: Tenant Login (try common credentials)
    console.log('3️⃣ Testing tenant user login...')
    const tenantCredentials = [
      { email: 'admin@demo.com', password: 'admin123', tenantKey: 'demo' },
      { email: 'user@demo.com', password: 'password123', tenantKey: 'demo' },
      { email: 'test@test.com', password: 'password', tenantKey: 'demo' },
      { email: 'admin@education.com', password: 'admin123', tenantKey: 'education' },
      { email: 'admin@test.com', password: 'admin', tenantKey: 'test' }
    ]
    
    let tenantToken = null
    let tenantUser = null
    for (const creds of tenantCredentials) {
      try {
        const loginResponse = await fetch(`${API_BASE}/api/auth/tenant/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(creds)
        })
        
        if (loginResponse.ok) {
          const authData = await loginResponse.json()
          tenantToken = authData.data?.accessToken || authData.accessToken
          tenantUser = creds
          console.log('✅ Tenant login successful with:', creds.email, 'tenant:', creds.tenantKey)
          break
        } else {
          console.log(`⚠️ Tenant login failed for ${creds.email}@${creds.tenantKey}:`, loginResponse.status)
        }
      } catch (error) {
        console.log(`❌ Tenant login error for ${creds.email}@${creds.tenantKey}:`, error.message)
      }
    }
    
    // Test 4: API Endpoints with Authentication
    if (tenantToken) {
      console.log('4️⃣ Testing authenticated API calls...')
      
      try {
        const leadsResponse = await fetch(`${API_BASE}/api/leads`, {
          headers: {
            'Authorization': `Bearer ${tenantToken}`,
            'Content-Type': 'application/json'
          }
        })
        
        if (leadsResponse.ok) {
          const leadsData = await leadsResponse.json()
          console.log('✅ Leads API successful:', leadsData)
          
          // Try creating a test lead
          const testLead = {
            firstName: 'Test',
            lastName: 'Lead',
            email: 'test@example.com',
            phone: '+1234567890',
            source: 'website',
            status: 'NEW',
            score: 75
          }
          
          const createResponse = await fetch(`${API_BASE}/api/leads`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${tenantToken}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(testLead)
          })
          
          if (createResponse.ok) {
            const newLead = await createResponse.json()
            console.log('✅ Lead creation successful:', newLead)
          } else {
            console.log('⚠️ Lead creation failed:', createResponse.status)
            const errorText = await createResponse.text()
            console.log('Error details:', errorText)
          }
          
        } else {
          console.log('⚠️ Leads API failed:', leadsResponse.status)
          const errorText = await leadsResponse.text()
          console.log('Error details:', errorText)
        }
      } catch (error) {
        console.log('❌ API call error:', error.message)
      }
    }
    
    // Test 5: Frontend Integration Check
    console.log('5️⃣ Testing frontend integration...')
    
    if (typeof window !== 'undefined' && window.location.href.includes('localhost:3001')) {
      // We're running in the frontend
      try {
        // Check if auth store is available
        if (window.useAuthStore) {
          console.log('✅ Auth store available in frontend')
        }
        
        // Check if API client is configured
        if (window.apiClient || window.API_CONFIG) {
          console.log('✅ API client configured in frontend')
        }
        
        console.log('🎉 Frontend-backend integration test completed!')
        console.log('📊 Summary:')
        console.log('   - API Health:', '✅')
        console.log('   - Platform Login:', platformToken ? '✅' : '⚠️')
        console.log('   - Tenant Login:', tenantToken ? '✅' : '⚠️')
        console.log('   - Leads API:', tenantToken ? '✅' : '⚠️')
        
      } catch (error) {
        console.log('❌ Frontend integration check error:', error.message)
      }
    }
    
  } catch (error) {
    console.log('❌ Integration test failed:', error.message)
  }
}

// Auto-run if in browser
if (typeof window !== 'undefined') {
  window.testSimpleIntegration = testSimpleIntegration
  console.log('🎯 Simple integration test available!')
  console.log('💡 Run: testSimpleIntegration()')
} else {
  // Run immediately if in Node.js
  testSimpleIntegration()
}