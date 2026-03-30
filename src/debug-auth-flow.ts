/**
 * Authentication Flow Debug Script
 * Tests the complete authentication flow from login to API access
 */

const API_BASE_URL = 'https://f1ebc1fef674.ngrok-free.app'; // API Gateway URL

interface AuthResponse {
  success: boolean;
  data: {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
    sessionId: string;
    user: {
      id: number;
      username: string;
      email: string;
      userType: string;
      tenantId?: number;
      tenantKey?: string;
    };
  };
  message?: string;
}

async function testAuthFlow() {
  console.log('🧪 Starting Authentication Flow Debug Test');
  console.log('====================================================');

  try {
    // Step 1: Test Platform Admin Login
    console.log('\n🔐 Step 1: Testing Platform Admin Login');
    const loginResponse = await fetch(`${API_BASE_URL}/api/auth/platform/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@platform.com',
        password: 'admin123'
      })
    });

    console.log('Login Response Status:', loginResponse.status);
    console.log('Login Response Headers:', Object.fromEntries(loginResponse.headers.entries()));

    if (!loginResponse.ok) {
      const errorData = await loginResponse.json();
      console.error('❌ Login Failed:', {
        status: loginResponse.status,
        statusText: loginResponse.statusText,
        error: errorData
      });
      return;
    }

    const authData: AuthResponse = await loginResponse.json();
    console.log('✅ Login Successful:', {
      hasAccessToken: !!authData.data?.accessToken,
      tokenLength: authData.data?.accessToken?.length,
      user: authData.data?.user,
      expiresIn: authData.data?.expiresIn
    });

    const accessToken = authData.data.accessToken;
    
    // Step 2: Store tokens (simulate frontend behavior)
    console.log('\n💾 Step 2: Storing tokens in localStorage');
    localStorage.setItem('access_token', accessToken);
    localStorage.setItem('refresh_token', authData.data.refreshToken);
    localStorage.setItem('session_id', authData.data.sessionId);
    
    const expiryTime = Date.now() + (authData.data.expiresIn * 1000) - 60000;
    localStorage.setItem('token_expiry', expiryTime.toString());
    
    console.log('✅ Tokens stored successfully');

    // Step 3: Test JWT Token Decoding
    console.log('\n🔍 Step 3: Decoding JWT Token');
    try {
      const tokenPayload = JSON.parse(atob(accessToken.split('.')[1]));
      console.log('✅ Token decoded successfully:', {
        userId: tokenPayload.userId || tokenPayload.sub,
        email: tokenPayload.email,
        userType: tokenPayload.userType,
        roles: tokenPayload.roles,
        permissions: tokenPayload.permissions,
        exp: tokenPayload.exp,
        iat: tokenPayload.iat,
        iss: tokenPayload.iss,
        aud: tokenPayload.aud
      });
    } catch (error) {
      console.error('❌ Failed to decode JWT token:', error);
    }

    // Step 4: Test Platform Admin API Access
    console.log('\n🌐 Step 4: Testing Platform Admin API Access');
    const templatesResponse = await fetch(`${API_BASE_URL}/api/platform-admin/templates?size=10&sortBy=updatedAt&sortDirection=desc`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`
      }
    });

    console.log('Templates API Response:', {
      status: templatesResponse.status,
      statusText: templatesResponse.statusText,
      ok: templatesResponse.ok,
      headers: Object.fromEntries(templatesResponse.headers.entries())
    });

    if (templatesResponse.ok) {
      const templatesData = await templatesResponse.json();
      console.log('✅ Templates API Success:', {
        hasData: !!templatesData,
        dataKeys: typeof templatesData === 'object' ? Object.keys(templatesData) : []
      });
    } else {
      const errorData = await templatesResponse.json().catch(() => null);
      console.error('❌ Templates API Failed:', {
        status: templatesResponse.status,
        error: errorData
      });
      
      // Step 5: Test token validation directly
      console.log('\n🔍 Step 5: Testing token validation');
      console.log('Token being sent:', `Bearer ${accessToken.substring(0, 20)}...`);
      console.log('Token length:', accessToken.length);
      console.log('Token starts with Bearer?', `Bearer ${accessToken}`.startsWith('Bearer '));
    }

    // Step 6: Test other protected endpoints
    console.log('\n🧪 Step 6: Testing other protected endpoints');
    
    const endpoints = [
      '/api/platform-admin/metrics',
      '/api/platform-admin/tenants',
      '/api/auth/health'
    ];
    
    for (const endpoint of endpoints) {
      try {
        console.log(`Testing ${endpoint}...`);
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        });
        
        console.log(`${endpoint}: ${response.status} ${response.statusText}`);
      } catch (error) {
        console.error(`${endpoint} failed:`, error);
      }
    }

  } catch (error) {
    console.error('❌ Auth Flow Test Failed:', error);
  }
}

// Run the test
testAuthFlow();

export default testAuthFlow;