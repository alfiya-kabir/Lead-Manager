/**
 * Test Complete Authentication Flow via API Gateway
 */

async function testCompleteFlow() {
  try {
    console.log('=== Testing Complete Authentication Flow via API Gateway ===');
    
    // Step 1: Login via API Gateway
    const loginResponse = await fetch('http://localhost:8086/api/auth/platform/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@platform.com', password: 'admin123' })
    });
    
    if (!loginResponse.ok) {
      throw new Error(`Login failed: ${loginResponse.status}`);
    }
    
    const loginData = await loginResponse.json();
    console.log('✅ Login successful via API Gateway');
    
    // Step 2: API call via API Gateway  
    const apiResponse = await fetch('http://localhost:8086/api/platform-admin/templates', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${loginData.data.accessToken}`
      }
    });
    
    console.log('API Response via Gateway:', {
      status: apiResponse.status,
      statusText: apiResponse.statusText,
      headers: Object.fromEntries(apiResponse.headers.entries())
    });
    
    if (apiResponse.ok) {
      const data = await apiResponse.json();
      console.log('✅ SUCCESS: Platform Admin API accessible via Gateway!');
      console.log('Response type:', typeof data);
      console.log('Has data:', !!data.data);
      console.log('Data length:', Array.isArray(data.data) ? data.data.length : 'not array');
    } else {
      const errorText = await apiResponse.text();
      console.log('❌ FAILED: API call via Gateway failed');
      console.log('Status:', apiResponse.status);
      console.log('Error response:', errorText);
    }
    
  } catch (error) {
    console.error('❌ Complete flow test failed:', error.message);
    console.error('Full error:', error);
  }
}

testCompleteFlow();