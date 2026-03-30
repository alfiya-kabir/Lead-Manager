/**
 * Platform Admin Testing Utility
 * Use this to test platform admin login and create default admin if needed
 */

const API_BASE_URL = 'https://f1ebc1fef674.ngrok-free.app'

export interface PlatformAdminTestResult {
  success: boolean
  message: string
  token?: string
  user?: any
}

/**
 * Test platform admin login
 */
export async function testPlatformAdminLogin(): Promise<PlatformAdminTestResult> {
  try {
    console.log('🔍 Testing platform admin login...')
    
    const response = await fetch(`${API_BASE_URL}/api/auth/platform/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@platform.com',
        password: 'admin123'
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      return {
        success: false,
        message: `Login failed: ${response.status} - ${errorText}`
      }
    }

    const data = await response.json()
    
    return {
      success: true,
      message: 'Platform admin login successful!',
      token: data.token,
      user: data.user
    }
    
  } catch (error) {
    return {
      success: false,
      message: `Login error: ${error instanceof Error ? error.message : 'Unknown error'}`
    }
  }
}

/**
 * Create default platform admin user (if needed)
 */
export async function createDefaultPlatformAdmin(): Promise<PlatformAdminTestResult> {
  try {
    console.log('🔧 Creating default platform admin...')
    
    const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true',
      },
      body: JSON.stringify({
        email: 'admin@platform.com',
        password: 'admin123',
        firstName: 'Platform',
        lastName: 'Admin',
        role: 'PLATFORM_ADMIN'
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      return {
        success: false,
        message: `User creation failed: ${response.status} - ${errorText}`
      }
    }

    const data = await response.json()
    
    return {
      success: true,
      message: 'Default platform admin created successfully!',
      user: data
    }
    
  } catch (error) {
    return {
      success: false,
      message: `Creation error: ${error instanceof Error ? error.message : 'Unknown error'}`
    }
  }
}

/**
 * Test backend connectivity
 */
export async function testBackendConnectivity(): Promise<PlatformAdminTestResult> {
  try {
    console.log('🌐 Testing backend connectivity...')
    
    const response = await fetch(`${API_BASE_URL}/api/auth/health`, {
      method: 'GET',
    })

    if (!response.ok) {
      return {
        success: false,
        message: `Backend not accessible: ${response.status}`
      }
    }

    return {
      success: true,
      message: 'Backend is accessible!'
    }
    
  } catch (error) {
    return {
      success: false,
      message: `Backend connection error: ${error instanceof Error ? error.message : 'Unknown error'}`
    }
  }
}

/**
 * Run comprehensive platform admin tests
 */
export async function runPlatformAdminTests(): Promise<void> {
  console.log('🚀 Starting platform admin tests...\n')
  
  // Test 1: Backend connectivity
  const connectTest = await testBackendConnectivity()
  console.log(`1. Backend Connectivity: ${connectTest.success ? '✅' : '❌'} ${connectTest.message}`)
  
  if (!connectTest.success) {
    console.log('\n❌ Backend is not accessible. Please ensure backend services are running:')
    console.log('   cd /path/to/backend && ./start-dev.sh')
    return
  }
  
  // Test 2: Platform admin login
  const loginTest = await testPlatformAdminLogin()
  console.log(`2. Platform Admin Login: ${loginTest.success ? '✅' : '❌'} ${loginTest.message}`)
  
  if (loginTest.success) {
    console.log('\n🎉 Platform admin login is working!')
    console.log('You can now login with:')
    console.log('   Email: admin@platform.com')
    console.log('   Password: admin123')
    
    if (loginTest.token) {
      console.log(`   Token: ${loginTest.token.substring(0, 50)}...`)
    }
  } else {
    console.log('\n❌ Platform admin login failed.')
    console.log('This might mean:')
    console.log('1. The default admin user does not exist')
    console.log('2. Backend services are not fully initialized')
    console.log('3. Database is not properly set up')
    
    // Test 3: Try to create default admin
    console.log('\n🔧 Attempting to create default admin...')
    const createTest = await createDefaultPlatformAdmin()
    console.log(`3. Create Default Admin: ${createTest.success ? '✅' : '❌'} ${createTest.message}`)
    
    if (createTest.success) {
      console.log('\n🎉 Default admin created! Try logging in again.')
    }
  }
  
  console.log('\n📖 For more help, check the backend README.md file.')
}

// Export for browser console use
declare global {
  interface Window {
    testPlatformAdmin: typeof runPlatformAdminTests
    loginPlatformAdmin: typeof testPlatformAdminLogin
  }
}

if (typeof window !== 'undefined') {
  window.testPlatformAdmin = runPlatformAdminTests
  window.loginPlatformAdmin = testPlatformAdminLogin
}