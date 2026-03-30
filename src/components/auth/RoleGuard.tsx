import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useRolePermissionStore, useAuthStore } from '@/store'
import type { UserType } from '@/types/store-types'

interface RoleGuardProps {
  children: ReactNode
  allowedUserTypes?: UserType[]
  requiredPermissions?: string[]
  requiredPermissionLevel?: 'all' | 'any'
  fallbackRoute?: string
  fallbackComponent?: ReactNode
  showLoader?: boolean
}

/**
 * RoleGuard Component
 * Protects routes and components based on user roles and permissions
 */
export function RoleGuard({
  children,
  allowedUserTypes = [],
  requiredPermissions = [],
  requiredPermissionLevel = 'all',
  fallbackRoute = '/unauthorized',
  fallbackComponent,
  showLoader = true
}: RoleGuardProps) {
  const { user, isAuthenticated } = useAuthStore()
  const { 
    hasPermission,
    hasAnyPermission,
    hasUserType,
    permissionsLoading,
    loadUserPermissions
  } = useRolePermissionStore()
  
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkAuthorization = async () => {
      setIsLoading(true)
      
      // Not authenticated - deny access
      if (!isAuthenticated || !user) {
        setIsAuthorized(false)
        setIsLoading(false)
        return
      }

      // Load user permissions if not loaded
      if (!permissionsLoading && user.id) {
        try {
          await loadUserPermissions(user.id)
        } catch (error) {
          setIsAuthorized(false)
          setIsLoading(false)
          return
        }
      }

      // Wait for permissions to load
      if (permissionsLoading) {
        return
      }

      let authorized = true

      // Check user type requirements
      if (allowedUserTypes.length > 0) {
        authorized = authorized && allowedUserTypes.some(userType => hasUserType(userType))
      }

      // Check permission requirements
      if (requiredPermissions.length > 0) {
        if (requiredPermissionLevel === 'all') {
          authorized = authorized && requiredPermissions.every(permission => hasPermission(permission))
        } else {
          authorized = authorized && hasAnyPermission(requiredPermissions)
        }
      }

      setIsAuthorized(authorized)
      setIsLoading(false)
    }

    checkAuthorization()
  }, [
    isAuthenticated,
    user,
    allowedUserTypes,
    requiredPermissions,
    requiredPermissionLevel,
    hasPermission,
    hasAnyPermission,
    hasUserType,
    permissionsLoading,
    loadUserPermissions
  ])

  // Show loading state
  if (isLoading || permissionsLoading) {
    if (showLoader) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600 dark:text-gray-400">Checking permissions...</span>
        </div>
      )
    }
    return null
  }

  // Not authorized
  if (isAuthorized === false) {
    if (fallbackComponent) {
      return <>{fallbackComponent}</>
    }
    
    if (!isAuthenticated) {
      return <Navigate to="/login" replace />
    }
    
    return <Navigate to={fallbackRoute} replace />
  }

  // Authorized - render children
  return <>{children}</>
}

/**
 * Component-level permission guard
 * Use for hiding/showing individual UI components
 */
interface ComponentGuardProps {
  children: ReactNode
  requiredPermissions?: string[]
  allowedUserTypes?: UserType[]
  requiredPermissionLevel?: 'all' | 'any'
  fallback?: ReactNode
  hideCompletely?: boolean
  requirementLevel?: 'all' | 'any'
}

export function ComponentGuard({
  children,
  requiredPermissions = [],
  allowedUserTypes = [],
  requiredPermissionLevel = 'all',
  fallback = null,
  hideCompletely = false
}: ComponentGuardProps) {
  const { user, isAuthenticated } = useAuthStore()
  const { hasPermission, hasAnyPermission, hasUserType } = useRolePermissionStore()

  // Not authenticated
  if (!isAuthenticated || !user) {
    return hideCompletely ? null : <>{fallback}</>
  }

  let authorized = true

  // Check user type requirements
  if (allowedUserTypes.length > 0) {
    authorized = authorized && allowedUserTypes.some(userType => hasUserType(userType))
  }

  // Check permission requirements
  if (requiredPermissions.length > 0) {
    if (requiredPermissionLevel === 'all') {
      authorized = authorized && requiredPermissions.every(permission => hasPermission(permission))
    } else {
      authorized = authorized && hasAnyPermission(requiredPermissions)
    }
  }

  // Not authorized
  if (!authorized) {
    return hideCompletely ? null : <>{fallback}</>
  }

  // Authorized
  return <>{children}</>
}

/**
 * Hook for programmatic permission checking
 */
export function usePermissionCheck() {
  const { user, isAuthenticated } = useAuthStore()
  const { hasPermission, hasAnyPermission, hasUserType } = useRolePermissionStore()

  const checkPermission = (permission: string) => {
    if (!isAuthenticated || !user) return false
    return hasPermission(permission)
  }

  const checkAnyPermission = (permissions: string[]) => {
    if (!isAuthenticated || !user) return false
    return hasAnyPermission(permissions)
  }

  const checkUserType = (userType: UserType) => {
    if (!isAuthenticated || !user) return false
    return hasUserType(userType)
  }

  const checkRoute = (_route: string) => {
    // This would be enhanced to check route-specific permissions
    // For now, basic authentication check
    return isAuthenticated && user !== null
  }

  return {
    canAccess: checkPermission,
    canAccessAny: checkAnyPermission,
    hasRole: checkUserType,
    canAccessRoute: checkRoute,
    isAuthenticated,
    user
  }
}

export default RoleGuard