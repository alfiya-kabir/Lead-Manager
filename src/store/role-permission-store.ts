import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  RolePermissionStore,
  RoleDefinition,
  Permission,
  UserType
} from '@/types/store-types'
import { apiClient, handleApiError, API_CONFIG } from '@/lib/api-client'
import type { ApiError } from '@/lib/api-client'

/**
 * Role Permission Store
 * Manages dynamic role-based permissions and UI state
 * Controls component visibility, route access, and feature availability
 */
export const useRolePermissionStore = create<RolePermissionStore>()(
  persist(
    (set, get) => ({
      // Initial state
      userRoles: [],
      effectivePermissions: [],
      permissionCache: {},
      allowedRoutes: [],
      hiddenComponents: [],
      disabledFeatures: [],
      conditionalAccess: {},
      navigationItems: [],
      lastPermissionCheck: null,
      permissionRefreshInterval: 300000, // 5 minutes
      permissionsLoading: false,
      error: null,

      // Permission management
      loadUserPermissions: async (userId: number) => {
        set({ permissionsLoading: true, error: null })

        try {
          const response = await apiClient.get<{
            roles: RoleDefinition[]
            effectivePermissions: Permission[]
          }>(`${API_CONFIG.ENDPOINTS.AUTH.USER_PERMISSIONS}/${userId}`)

          const { roles, effectivePermissions } = response.data

          set({
            userRoles: roles,
            effectivePermissions,
            lastPermissionCheck: new Date(),
            permissionsLoading: false
          })

          // Update UI state based on new permissions
          get().updateAllowedRoutes()
          get().updateNavigationItems()

        } catch (error) {
          const errorMessage = handleApiError(error as ApiError)
          set({
            error: errorMessage,
            permissionsLoading: false
          })
        }
      },

      checkPermission: (resource: string, action: string, context?: any) => {
        const state = get()
        const cacheKey = `${resource}:${action}:${JSON.stringify(context || {})}`

        // Check cache first
        if (cacheKey in state.permissionCache) {
          return state.permissionCache[cacheKey]
        }

        // Check effective permissions
        const hasPermission = state.effectivePermissions.some(permission => {
          if (permission.resource !== resource) {
            return false
          }

          if (!permission.actions.includes(action)) {
            return false
          }

          // Check scope and conditions if provided
          if (context && permission.conditions) {
            return evaluateConditions(permission.conditions, context)
          }

          return true
        })

        // Cache the result
        set((state) => ({
          permissionCache: {
            ...state.permissionCache,
            [cacheKey]: hasPermission
          }
        }))

        return hasPermission
      },

      refreshPermissions: async () => {
        const state = get()

        // Check if refresh is needed
        if (state.lastPermissionCheck) {
          const timeSinceLastCheck = Date.now() - state.lastPermissionCheck.getTime()
          if (timeSinceLastCheck < state.permissionRefreshInterval) {
            return // Skip refresh if not enough time has passed
          }
        }

        // Clear cache before refresh
        get().clearPermissionCache()

        // Re-fetch permissions (assumes user ID is available from auth store)
        // This would typically get the user ID from the auth store
        const userId = 1 // Placeholder - would come from auth store
        await get().loadUserPermissions(userId)
      },

      // UI state management
      updateAllowedRoutes: () => {
        const _state = get()
        const routes = []

        // Define route permissions
        const routePermissions = [
          { path: '/dashboard', resource: 'dashboard', action: 'view' },
          { path: '/leads', resource: 'leads', action: 'view' },
          { path: '/leads/create', resource: 'leads', action: 'create' },
          { path: '/campaigns', resource: 'campaigns', action: 'view' },
          { path: '/analytics', resource: 'analytics', action: 'view' },
          { path: '/platform-admin', resource: 'platform', action: 'admin' },
          { path: '/tenant-admin', resource: 'tenant', action: 'admin' },
          { path: '/users', resource: 'users', action: 'view' },
          { path: '/settings', resource: 'settings', action: 'view' },
        ]

        for (const { path, resource, action } of routePermissions) {
          if (get().checkPermission(resource, action)) {
            routes.push(path)
          }
        }

        set({ allowedRoutes: routes })
      },

      updateNavigationItems: () => {
        const _state = get()
        const checkPermission = get().checkPermission

        // Get current user from auth store to provide fallback navigation
        let currentUser = null
        try {
          const authStore = require('./auth-store').useAuthStore.getState()
          currentUser = authStore.user
        } catch (error) {
        }

        // Debug logging


        // Helper function to check permissions with user type fallback
        const hasAccess = (resource: string, action: string, userTypeFallback?: string[]) => {
          const hasPermission = checkPermission(resource, action)

          // If permissions aren't loaded but user matches fallback types, allow access
          if (!hasPermission && userTypeFallback && currentUser?.userType) {
            return userTypeFallback.includes(currentUser.userType)
          }

          return hasPermission
        }

        // Platform admin navigation (using corrected /admin paths)
        const platformAdminItems = currentUser?.userType && ['SUPER_ADMIN', 'PLATFORM_ADMIN', 'TEMPLATE_DESIGNER', 'PLATFORM_SUPPORT'].includes(currentUser.userType)
          ? [
            {
              id: 'platform-dashboard',
              label: 'Dashboard',
              path: '/admin/dashboard',
              icon: 'home',
              visible: true,
              enabled: true
            },
            {
              id: 'platform-templates',
              label: 'Templates',
              path: '/admin/templates',
              icon: 'file-text',
              visible: true,
              enabled: true
            },
            {
              id: 'platform-tenants',
              label: 'Tenant Management',
              path: '/admin/tenants',
              icon: 'building',
              visible: true,
              enabled: true
            },
            {
              id: 'platform-users',
              label: 'User Management',
              path: '/admin/users',
              icon: 'users',
              visible: true,
              enabled: true
            },
            {
              id: 'platform-analytics',
              label: 'System Analytics',
              path: '/admin/analytics',
              icon: 'chart-bar',
              visible: true,
              enabled: true
            },
            {
              id: 'platform-security',
              label: 'Security',
              path: '/admin/security',
              icon: 'shield',
              visible: true,
              enabled: true
            },
            {
              id: 'platform-health',
              label: 'System Health',
              path: '/admin/health',
              icon: 'activity',
              visible: true,
              enabled: true
            },
            {
              id: 'platform-settings',
              label: 'Platform Settings',
              path: '/admin/settings',
              icon: 'settings',
              visible: true,
              enabled: true
            }
          ]
          : []

        // Tenant user navigation
        const tenantUserItems = currentUser?.userType && ['TENANT_ADMIN', 'DEPARTMENT_MANAGER', 'TENANT_USER', 'MARKETING_TEAM'].includes(currentUser.userType)
          ? [
            {
              id: 'dashboard',
              label: 'Dashboard',
              path: '/dashboard',
              icon: 'home',
              visible: hasAccess('dashboard', 'view', ['TENANT_ADMIN', 'DEPARTMENT_MANAGER', 'TENANT_USER', 'MARKETING_TEAM']),
              enabled: hasAccess('dashboard', 'view', ['TENANT_ADMIN', 'DEPARTMENT_MANAGER', 'TENANT_USER', 'MARKETING_TEAM'])
            },
            {
              id: 'leads',
              label: 'Leads',
              path: '/lead',
              icon: 'users',
              visible: hasAccess('leads', 'view', ['TENANT_ADMIN', 'DEPARTMENT_MANAGER', 'TENANT_USER', 'MARKETING_TEAM']),
              enabled: hasAccess('leads', 'view', ['TENANT_ADMIN', 'DEPARTMENT_MANAGER', 'TENANT_USER', 'MARKETING_TEAM']),
              children: [
                {
                  id: 'leads-list',
                  label: 'All Leads',
                  path: '/lead',
                  visible: hasAccess('leads', 'view', ['TENANT_ADMIN', 'DEPARTMENT_MANAGER', 'TENANT_USER', 'MARKETING_TEAM']),
                  enabled: hasAccess('leads', 'view', ['TENANT_ADMIN', 'DEPARTMENT_MANAGER', 'TENANT_USER', 'MARKETING_TEAM'])
                },
                {
                  id: 'leads-create',
                  label: 'Create Lead',
                  path: '/lead/create',
                  visible: hasAccess('leads', 'create', ['TENANT_ADMIN', 'DEPARTMENT_MANAGER', 'MARKETING_TEAM']),
                  enabled: hasAccess('leads', 'create', ['TENANT_ADMIN', 'DEPARTMENT_MANAGER', 'MARKETING_TEAM'])
                },
                {
                  id: 'leads-import',
                  label: 'Import Leads',
                  path: '/lead/import',
                  visible: hasAccess('leads', 'import', ['TENANT_ADMIN', 'DEPARTMENT_MANAGER']),
                  enabled: hasAccess('leads', 'import', ['TENANT_ADMIN', 'DEPARTMENT_MANAGER'])
                }
              ]
            },
            {
              id: 'campaigns',
              label: 'Campaigns',
              path: '/campaigns',
              icon: 'megaphone',
              visible: hasAccess('campaigns', 'view', ['TENANT_ADMIN', 'DEPARTMENT_MANAGER', 'MARKETING_TEAM']),
              enabled: hasAccess('campaigns', 'view', ['TENANT_ADMIN', 'DEPARTMENT_MANAGER', 'MARKETING_TEAM']),
              children: [
                {
                  id: 'campaigns-list',
                  label: 'All Campaigns',
                  path: '/campaigns',
                  visible: hasAccess('campaigns', 'view', ['TENANT_ADMIN', 'DEPARTMENT_MANAGER', 'MARKETING_TEAM']),
                  enabled: hasAccess('campaigns', 'view', ['TENANT_ADMIN', 'DEPARTMENT_MANAGER', 'MARKETING_TEAM'])
                },
                {
                  id: 'campaigns-create',
                  label: 'Create Campaign',
                  path: '/campaigns/create',
                  visible: hasAccess('campaigns', 'create', ['TENANT_ADMIN', 'DEPARTMENT_MANAGER', 'MARKETING_TEAM']),
                  enabled: hasAccess('campaigns', 'create', ['TENANT_ADMIN', 'DEPARTMENT_MANAGER', 'MARKETING_TEAM'])
                }
              ]
            },
            {
              id: 'analytics',
              label: 'Analytics',
              path: '/analytics',
              icon: 'chart-bar',
              visible: hasAccess('analytics', 'view', ['TENANT_ADMIN', 'DEPARTMENT_MANAGER']),
              enabled: hasAccess('analytics', 'view', ['TENANT_ADMIN', 'DEPARTMENT_MANAGER'])
            },
            {
              id: 'tenant-admin',
              label: 'Tenant Settings',
              path: '/tenant-admin',
              icon: 'building',
              visible: hasAccess('tenant', 'admin', ['TENANT_ADMIN']),
              enabled: hasAccess('tenant', 'admin', ['TENANT_ADMIN']),
              children: [
                {
                  id: 'tenant-users',
                  label: 'User Management',
                  path: '/tenant-admin/users',
                  visible: hasAccess('users', 'manage', ['TENANT_ADMIN']),
                  enabled: hasAccess('users', 'manage', ['TENANT_ADMIN'])
                },
                {
                  id: 'tenant-config',
                  label: 'Configuration',
                  path: '/tenant-admin/config',
                  visible: hasAccess('tenant', 'configure', ['TENANT_ADMIN']),
                  enabled: hasAccess('tenant', 'configure', ['TENANT_ADMIN'])
                }
              ]
            },
            {
              id: 'settings',
              label: 'Settings',
              path: '/settings',
              icon: 'settings',
              visible: hasAccess('settings', 'view', ['TENANT_ADMIN', 'DEPARTMENT_MANAGER', 'TENANT_USER', 'MARKETING_TEAM']),
              enabled: hasAccess('settings', 'view', ['TENANT_ADMIN', 'DEPARTMENT_MANAGER', 'TENANT_USER', 'MARKETING_TEAM'])
            }
          ]
          : []

        // Choose navigation based on user type
        const navigationItems = currentUser?.userType && ['SUPER_ADMIN', 'PLATFORM_ADMIN', 'TEMPLATE_DESIGNER', 'PLATFORM_SUPPORT'].includes(currentUser.userType)
          ? platformAdminItems
          : tenantUserItems

        set({ navigationItems })
      },

      checkComponentPermission: (componentId: string) => {
        const state = get()
        return !state.hiddenComponents.includes(componentId)
      },

      checkFeaturePermission: (featureId: string) => {
        const state = get()
        return !state.disabledFeatures.includes(featureId)
      },

      // Role-based filtering
      filterDataByPermissions: <T>(data: T[], resourceType: string): T[] => {
        const canView = get().checkPermission(resourceType, 'view')
        const canViewAll = get().checkPermission(resourceType, 'view_all')

        if (canViewAll) {
          return data
        }

        if (!canView) {
          return []
        }

        // Apply role-based filtering logic here
        // This would filter data based on user's scope (own, department, etc.)
        return data
      },

      applyPermissionContext: (context: Record<string, any>) => {
        // Update conditional access based on context
        const state = get()
        const conditionalAccess: Record<string, boolean> = {}

        // Evaluate conditional permissions with new context
        state.effectivePermissions.forEach(permission => {
          if (permission.conditions) {
            const key = `${permission.resource}:${permission.actions.join(',')}`
            conditionalAccess[key] = evaluateConditions(permission.conditions, context)
          }
        })

        set({ conditionalAccess })
      },

      // Cache management
      clearPermissionCache: () => {
        set({ permissionCache: {} })
      },

      // Error handling
      clearError: () => {
        set({ error: null })
      },

      // Simplified permission checks for navigation
      hasPermission: (permission: string) => {
        const state = get()
        return state.effectivePermissions.some(p =>
          p.actions.includes(permission.split(':')[1]) &&
          p.resource === permission.split(':')[0]
        )
      },

      hasAnyPermission: (permissions: string[]) => {
        return permissions.some(permission => get().hasPermission(permission))
      },

      hasUserType: (userType: UserType) => {
        const state = get()
        return state.userRoles.some(role => role.userType === userType)
      }
    }),
    {
      name: 'role-permission-store',
      partialize: (state) => ({
        userRoles: state.userRoles,
        effectivePermissions: state.effectivePermissions,
        lastPermissionCheck: state.lastPermissionCheck,
        // Don't persist cache for security
      })
    }
  )
)

/**
 * Helper function to evaluate permission conditions
 */
function evaluateConditions(conditions: Record<string, any>, context: Record<string, any>): boolean {
  for (const [key, expectedValue] of Object.entries(conditions)) {
    const contextValue = context[key]

    if (Array.isArray(expectedValue)) {
      if (!expectedValue.includes(contextValue)) {
        return false
      }
    } else if (typeof expectedValue === 'object' && expectedValue !== null) {
      // Handle complex conditions like range checks, etc.
      if (expectedValue.operator === 'in' && !expectedValue.values.includes(contextValue)) {
        return false
      }
      if (expectedValue.operator === 'equals' && contextValue !== expectedValue.value) {
        return false
      }
      if (expectedValue.operator === 'greater_than' && contextValue <= expectedValue.value) {
        return false
      }
    } else if (contextValue !== expectedValue) {
      return false
    }
  }

  return true
}

// Utility hooks for common permission checks
export const usePermissionCheck = (resource: string, action: string, context?: any) => {
  return useRolePermissionStore((state) => state.checkPermission(resource, action, context))
}

export const useComponentPermission = (componentId: string) => {
  return useRolePermissionStore((state) => state.checkComponentPermission(componentId))
}

export const useFeaturePermission = (featureId: string) => {
  return useRolePermissionStore((state) => state.checkFeaturePermission(featureId))
}

export const useNavigationItems = () => {
  return useRolePermissionStore((state) => state.navigationItems)
}

// Export type for use in components
export type { RolePermissionStore }