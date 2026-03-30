/**
 * Authentication Debug Utilities
 * Helper functions to test and debug authentication and navigation flows
 */

import { useAuthStore } from '@/store/auth-store'
import { useRolePermissionStore } from '@/store/role-permission-store'
import type { AuthUser } from '@/types'

export interface AuthDebugInfo {
  user: {
    id?: number | null
    email?: string
    userType?: string
    tenantId?: number | null
    tenantKey?: string | null
  } | null
  authentication: {
    isAuthenticated: boolean
    isLoading: boolean
    hasAccessToken: boolean
    hasRefreshToken: boolean
    error?: string | null
  }
  permissions: {
    effectivePermissions: number
    userRoles: number
    navigationItems: number
    visibleNavigationItems: number
    permissionsLoading: boolean
    error?: string | null
  }
  navigation: Array<{
    id: string
    label: string
    path: string
    visible: boolean
    enabled: boolean
  }>
}

/**
 * Get comprehensive auth debug information
 */
export const getAuthDebugInfo = (): AuthDebugInfo => {
  const authStore = useAuthStore.getState()
  const roleStore = useRolePermissionStore.getState()

  return {
    user: authStore.user ? {
      id: authStore.user.id,
      email: authStore.user.email,
      userType: authStore.user.userType,
      tenantId: authStore.user.tenantId,
      tenantKey: authStore.user.tenantKey
    } : null,
    authentication: {
      isAuthenticated: authStore.isAuthenticated,
      isLoading: authStore.isLoading,
      hasAccessToken: !!authStore.accessToken,
      hasRefreshToken: !!authStore.refreshToken,
      error: authStore.error
    },
    permissions: {
      effectivePermissions: roleStore.effectivePermissions?.length || 0,
      userRoles: roleStore.userRoles?.length || 0,
      navigationItems: roleStore.navigationItems?.length || 0,
      visibleNavigationItems: roleStore.navigationItems?.filter(item => item.visible).length || 0,
      permissionsLoading: roleStore.permissionsLoading,
      error: roleStore.error
    },
    navigation: roleStore.navigationItems?.map(item => ({
      id: item.id,
      label: item.label,
      path: item.path,
      visible: item.visible,
      enabled: item.enabled
    })) || []
  }
}

/**
 * Log comprehensive auth debug information
 */
export const logAuthDebugInfo = () => {
  const debugInfo = getAuthDebugInfo()

  console.group('🔍 Authentication Debug Information')
  console.log('👤 User Info:', debugInfo.user)
  console.log('🔐 Authentication:', debugInfo.authentication)
  console.log('🛡️ Permissions:', debugInfo.permissions)
  console.log('🧭 Navigation Items:', debugInfo.navigation)
  console.groupEnd()

  return debugInfo
}

/**
 * Test user type detection
 */
export const testUserTypeDetection = () => {
  const authStore = useAuthStore.getState()

  console.group('🧪 User Type Detection Test')
  console.log('Current User Type:', authStore.user?.userType)
  console.log('Is Platform User:', authStore.isPlatformUser())
  console.log('Is Tenant User:', authStore.isTenantUser())
  console.groupEnd()
}

/**
 * Test navigation generation
 */
export const testNavigationGeneration = () => {
  const roleStore = useRolePermissionStore.getState()

  console.group('🧪 Navigation Generation Test')

  // Force update navigation items
  roleStore.updateNavigationItems()

  const navigationItems = roleStore.navigationItems
  console.log('Total Navigation Items:', navigationItems.length)
  console.log('Visible Items:', navigationItems.filter(item => item.visible).length)
  console.log('Enabled Items:', navigationItems.filter(item => item.enabled).length)

  navigationItems.forEach(item => {
    console.log(`📍 ${item.label} (${item.id}):`, {
      path: item.path,
      visible: item.visible,
      enabled: item.enabled,
      children: item.children?.length || 0
    })
  })

  console.groupEnd()
}

/**
 * Simulate different user types for testing
 */
export const simulateUserType = (userType: string, email: string = 'test@example.com') => {
  const authStore = useAuthStore.getState()

  if (!authStore.user) {
    console.warn('No user logged in to simulate type change')
    return
  }

  // Create simulated user
  const simulatedUser: AuthUser = {
    ...authStore.user,
    userType: userType as AuthUser['userType'], // Type assertion
    email
  }
  // Update user in store
  authStore.setUser(simulatedUser)

  // Update navigation
  const roleStore = useRolePermissionStore.getState()
  roleStore.updateNavigationItems()

  console.log(`🎭 Simulated user type change to: ${userType}`)
  logAuthDebugInfo()
}

/**
 * Test role-based routing behavior
 */
export const testRoleBasedRouting = () => {
  const authStore = useAuthStore.getState()

  console.group('🧪 Role-Based Routing Test')

  if (!authStore.user) {
    console.warn('No user logged in for routing test')
    console.groupEnd()
    return
  }

  const userType = authStore.user.userType

  console.log('Current User Type:', userType)

  const isPlatformUser = ['SUPER_ADMIN', 'PLATFORM_ADMIN', 'TEMPLATE_DESIGNER', 'PLATFORM_SUPPORT'].includes(userType)
  const isTenantUser = ['TENANT_ADMIN', 'DEPARTMENT_MANAGER', 'TENANT_USER', 'MARKETING_TEAM'].includes(userType)

  console.log('Is Platform User:', isPlatformUser)
  console.log('Is Tenant User:', isTenantUser)

  if (isPlatformUser) {
    console.log('Expected Redirect:', '/admin/dashboard')
    console.log('Expected Navigation:', 'Platform admin navigation with Templates, Tenants, etc.')
  } else if (isTenantUser) {
    console.log('Expected Redirect:', '/dashboard')
    console.log('Expected Navigation:', 'Tenant navigation with Leads, Campaigns, etc.')
  } else {
    console.warn('Unknown user type - may cause routing issues')
  }

  console.groupEnd()
}