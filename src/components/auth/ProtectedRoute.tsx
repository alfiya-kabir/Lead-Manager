import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/auth-store'
import type { AuthUser } from '@/types'
import { AccessDenied } from '@/components/common/AccessDeniedCard'

interface ModulePermission {
  module: string;
  haveSubmodule: boolean;
  permission: Array<{
    subModule: string;
    actions: string[];
  }>;
}

interface ProtectedRouteProps {
  children: React.ReactNode
  /**
   * Required user types to access this route
   */
  allowedUserTypes?: AuthUser['userType'][]
  /**
   * Required module permission to access this route
   */
  requiredModule?: string
  /**
   * Redirect path when user is not authenticated
   * @default '/login'
   */
  redirectTo?: string
  /**
   * Show loading spinner while checking authentication
   * @default true
   */
  showLoading?: boolean
}

/**
 * Loading component shown while checking authentication status
 */
function AuthLoadingSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="flex flex-col items-center space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p className="text-gray-600 dark:text-gray-400">Checking authentication...</p>
      </div>
    </div>
  )
}

/**
 * Protected Route Component
 * Wraps routes that require authentication and optionally specific user types or permissions
 */
export function ProtectedRoute({
  children,
  allowedUserTypes,
  requiredModule,
  redirectTo = '/login',
  showLoading = true
}: ProtectedRouteProps) {
  const location = useLocation()
  const { 
    isAuthenticated, 
    isLoading, 
    user, 
    checkAuthStatus,
    isTokenExpired,
    refreshTokens 
  } = useAuthStore()
  
  const [isInitializing, setIsInitializing] = useState(true)

  useEffect(() => {
    let isMounted = true

    const initializeAuth = async () => {
      try {
        // Check if we have tokens and they're valid
        if (isTokenExpired()) {
          try {
            await refreshTokens()
          } catch (error) {
            // Refresh failed, will redirect to login
            console.error('Token refresh failed:', error)
          }
        } else {
          // Check general auth status
          await checkAuthStatus()
        }
      } catch (error) {
        console.error('Auth initialization failed:', error)
      } finally {
        if (isMounted) {
          setIsInitializing(false)
        }
      }
    }

    if (isInitializing) {
      initializeAuth()
    }

    return () => {
      isMounted = false
    }
  }, [isInitializing, checkAuthStatus, refreshTokens, isTokenExpired])

  // Show loading while initializing or during auth operations
  if ((isInitializing || isLoading) && showLoading) {
    return <AuthLoadingSpinner />
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated || !user) {
    return (
      <Navigate 
        to={redirectTo} 
        state={{ from: location }} 
        replace 
      />
    )
  }

  // Check user type authorization if specified
  // if (allowedUserTypes && allowedUserTypes.length > 0) {
  //   if (!allowedUserTypes.includes(user.userType)) {
  //     return (
  //       <AccessDenied
  //         title="Access Denied"
  //         message={`Required role: ${allowedUserTypes.join(', ')}`} 
  //         userRole={user.userType}
  //         className="min-h-[calc(100vh-9rem)]"
  //       />
  //     )
  //   }
  // }

  // Check module permission if specified
  if (requiredModule && requiredModule.toLowerCase() !== 'settings') {     //  Since settings  module is not given in permissions list from backend, we are allowing all authenticated users to access settings, will change this logic if needed in future
    const hasPermission = user.permissions?.some(
      (p: any) => p.module === requiredModule || 
      // Handle potential casing mismatches or display name differences if necessary
      p.module.toLowerCase() === requiredModule.toLowerCase()
    );

    if (!hasPermission) {
      return (
        <AccessDenied
          title="Access Denied"
          message={`You do not have access to the ${requiredModule} module.`}
          userRole={user.userType}
          className="min-h-[calc(100vh-9rem)]"
        />
      )
    }
  }

  // User is authenticated and authorized, render children
  return <>{children}</>
}

/**
 * Access Denied Component
 */
// function AccessDenied({ message, userRole }: { message: string, userRole: string }) {
//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
//       <div className="text-center space-y-4 p-8 bg-white dark:bg-gray-800 rounded-lg shadow-lg max-w-md w-full mx-4">
//         <div className="text-red-500 text-6xl">⚠</div>
//         <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
//           Access Denied
//         </h1>
//         <p className="text-gray-600 dark:text-gray-400">
//           {message}
//         </p>
//         <p className="text-xs text-gray-500 dark:text-gray-500 mt-4 border-t pt-4">
//           Your role: {userRole}
//         </p>
//       </div>
//     </div>
//   )
// }

/**
 * Higher-order component version of ProtectedRoute
 */
export function withAuth<P extends object>(
  Component: React.ComponentType<P>,
  options?: Omit<ProtectedRouteProps, 'children'>
) {
  return function AuthenticatedComponent(props: P) {
    return (
      <ProtectedRoute {...options}>
        <Component {...props} />
      </ProtectedRoute>
    )
  }
}

/**
 * Hook to check if current user has specific permissions
 */
export function useAuthPermissions() {
  const { user, isAuthenticated } = useAuthStore()

  const hasUserType = (userType: AuthUser['userType']): boolean => {
    return isAuthenticated && user?.userType === userType
  }

  const hasAnyUserType = (userTypes: AuthUser['userType'][]): boolean => {
    return isAuthenticated && user ? userTypes.includes(user.userType) : false
  }

  const hasModuleAccess = (moduleName: string): boolean => {
    if (!isAuthenticated || !user?.permissions) return false;
    return user.permissions.some((p: any) => p.module === moduleName);
  }

  const isAdmin = (): boolean => {
    return hasUserType('PLATFORM_ADMIN') || hasUserType('TENANT_ADMIN')
  }

  const isTenantUser = (): boolean => {
    return hasUserType('TENANT_USER')
  }

  const isPlatformAdmin = (): boolean => {
    return hasUserType('PLATFORM_ADMIN')
  }

  const isTenantAdmin = (): boolean => {
    return hasUserType('TENANT_ADMIN')
  }

  const belongsToTenant = (tenantKey: string): boolean => {
    return isAuthenticated && user?.tenantKey === tenantKey
  }

  return {
    user,
    isAuthenticated,
    hasUserType,
    hasAnyUserType,
    hasModuleAccess,
    isAdmin,
    isTenantUser,
    isPlatformAdmin,
    isTenantAdmin,
    belongsToTenant
  }
}

export default ProtectedRoute