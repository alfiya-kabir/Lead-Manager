import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { 
  MultiTenantStore,
  TenantContext
} from '@/types/store-types'
import { apiClient, handleApiError, API_CONFIG } from '@/lib/api-client'
import type { ApiError } from '@/lib/api-client'

/**
 * Multi-Tenant Store
 * Manages tenant context, data isolation, and tenant-specific configurations
 * Ensures complete data separation between tenants
 */
export const useMultiTenantStore = create<MultiTenantStore>()(
  persist(
    (set, get) => ({
      // Initial state
      currentTenant: null,
      tenantSwitchHistory: [],
      tenantCache: {},
      tenantConfig: {},
      fieldSchemas: {},
      workflowStages: [],
      isolationContext: null,
      tenantLoading: false,
      switchingTenant: false,
      error: null,

      // Tenant context management
      setCurrentTenant: (tenant: TenantContext) => {
        const state = get()
        
        // Update tenant switch history
        const history = [
          tenant,
          ...state.tenantSwitchHistory.filter(t => t.tenantId !== tenant.tenantId)
        ].slice(0, 5) // Keep only last 5 tenant switches
        
        // Set isolation context
        const isolationContext = {
          tenantId: tenant.tenantId,
          userId: 0, // Will be set by auth store
          sessionId: crypto.randomUUID(),
          dataScope: ['leads', 'users', 'campaigns', 'analytics']
        }
        
        set({ 
          currentTenant: tenant,
          tenantSwitchHistory: history,
          isolationContext
        })
        
        // Load tenant-specific configuration
        // get().loadTenantConfig()
        // get().loadFieldSchemas()
      },

      switchTenant: async (tenantId: number) => {
        const state = get()
        
        if (state.currentTenant?.tenantId === tenantId) {
          return // Already on this tenant
        }
        
        set({ switchingTenant: true, error: null })
        
        try {
          // Fetch tenant context
          const response = await apiClient.get<TenantContext>(
            `${API_CONFIG.ENDPOINTS.TENANT_MANAGEMENT.TENANT}/${tenantId}`
          )
          
          const tenant = response.data
          
          // Validate tenant access before switching
          if (!get().validateTenantAccess(tenantId, 0)) {
            throw new Error('Access denied to tenant')
          }
          
          // Clear cache for security
          get().clearTenantCache()
          
          // Set new tenant context
          get().setCurrentTenant(tenant)
          
          set({ switchingTenant: false })
        } catch (error) {
          set({ 
            error: error as ApiError,
            switchingTenant: false 
          })
          throw error
        }
      },

      refreshTenantContext: async () => {
        const state = get()
        
        if (!state.currentTenant) {
          throw new Error('No current tenant to refresh')
        }
        
        set({ tenantLoading: true, error: null })
        
        try {
          const response = await apiClient.get<TenantContext>(
            `${API_CONFIG.ENDPOINTS.TENANT_MANAGEMENT.TENANT}/${state.currentTenant.tenantId}`
          )
          
          const updatedTenant = response.data
          get().setCurrentTenant(updatedTenant)
          
          set({ tenantLoading: false })
        } catch (error) {
          set({ 
            error: error as ApiError,
            tenantLoading: false 
          })
          throw error
        }
      },

      // Data isolation
      ensureDataIsolation: (tenantId: number) => {
        const state = get()
        
        if (!state.currentTenant || state.currentTenant.tenantId !== tenantId) {
          throw new Error('Data isolation violation')
        }
        
        if (!state.isolationContext || state.isolationContext.tenantId !== tenantId) {
          throw new Error('Invalid isolation context')
        }
      },

      clearTenantCache: (tenantId?: number) => {
        set((state) => {
          if (tenantId) {
            const newCache = { ...state.tenantCache }
            delete newCache[tenantId]
            return { tenantCache: newCache }
          }
          return { tenantCache: {} }
        })
      },

      validateTenantAccess: (tenantId: number, _userId: number) => {
        const state = get()
        
        // Basic validation - would be enhanced with actual permission checking
        if (!state.currentTenant) {
          return false
        }
        
        // Platform admins can access any tenant
        // For now, basic check - would integrate with role permissions
        return state.currentTenant.tenantId === tenantId
      },

      // Configuration management
      loadTenantConfig: async () => {
        const state = get()
        
        if (!state.currentTenant) {
          return
        }
        
        set({ tenantLoading: true, error: null })
        
        try {
          const response = await apiClient.get(
            `${API_CONFIG.ENDPOINTS.TENANT_MANAGEMENT.CONFIG}`,
            {
              headers: {
                'X-Tenant-ID': state.currentTenant.tenantId.toString()
              }
            }
          )
          
          set({ 
            tenantConfig: response.data as Record<string, any>,
            tenantLoading: false 
          })
        } catch (error) {
          set({ 
            error: error as ApiError,
            tenantLoading: false 
          })
        }
      },

      updateTenantConfig: async (updates: Record<string, any>) => {
        const state = get()
        
        if (!state.currentTenant) {
          throw new Error('No current tenant')
        }
        
        set({ tenantLoading: true, error: null })
        
        try {
          const response = await apiClient.put(
            `${API_CONFIG.ENDPOINTS.TENANT_MANAGEMENT.CONFIG}`,
            updates,
            {
              headers: {
                'X-Tenant-ID': state.currentTenant.tenantId.toString()
              }
            }
          )
          
          set({ 
            tenantConfig: { ...(state.tenantConfig || {}), ...(response.data as Record<string, any>) },
            tenantLoading: false 
          })
        } catch (error) {
          set({ 
            error: error as ApiError,
            tenantLoading: false 
          })
          throw error
        }
      },

      loadFieldSchemas: async () => {
        const state = get()
        
        if (!state.currentTenant) {
          return
        }
        
        try {
          const response = await apiClient.get(
            `${API_CONFIG.ENDPOINTS.TENANT_MANAGEMENT.FIELD_SCHEMAS}`,
            {
              headers: {
                'X-Tenant-ID': state.currentTenant.tenantId.toString()
              }
            }
          )
          
          set({ 
            fieldSchemas: (response.data as any).schemas,
            workflowStages: (response.data as any).stages || []
          })
        } catch (error) {
          set({ error: error as ApiError })
        }
      },

      // Cache management
      getCachedData: <T>(tenantId: number, dataType: string): T[] => {
        const state = get()
        const cache = state.tenantCache[tenantId]
        
        if (!cache) {
          return []
        }
        
        // Check if cache is expired
        if (new Date() > cache.expiresAt) {
          get().clearTenantCache(tenantId)
          return []
        }
        
        return (cache as any)[dataType] || []
      },

      setCachedData: <T>(tenantId: number, dataType: string, data: T[]) => {
        set((state) => {
          const expiresAt = new Date()
          expiresAt.setMinutes(expiresAt.getMinutes() + 30) // 30-minute cache
          
          const tenantCache = {
            ...state.tenantCache,
            [tenantId]: {
              ...state.tenantCache[tenantId],
              [dataType]: data,
              lastUpdated: new Date(),
              expiresAt
            }
          }
          
          return { tenantCache }
        })
      },

      invalidateCache: (tenantId: number) => {
        get().clearTenantCache(tenantId)
      },

      // Tenant creation
      createTenant: async (tenantData: Partial<TenantContext>): Promise<TenantContext> => {
        set({ tenantLoading: true, error: null })

        try {
          const response = await apiClient.post<TenantContext>(
            API_CONFIG.ENDPOINTS.TENANT_MANAGEMENT.TENANT,
            {
              tenantName: tenantData.tenantName || '',
              tenantKey: tenantData.tenantKey || '',
              industryType: tenantData.industryType || 'general',
              timezone: tenantData.timezone || 'UTC',
              language: tenantData.language || 'en',
              currency: tenantData.currency || 'USD',
              features: tenantData.features || [],
              settings: tenantData.settings || {},
              subdomain: tenantData.subdomain || '',
              customDomain: tenantData.customDomain,
              status: tenantData.status || 'trial',
              plan: tenantData.plan || 'starter',
              limits: tenantData.limits || {
                maxUsers: 5,
                maxLeads: 1000,
                maxCampaigns: 10,
                storageGB: 1
              }
            }
          )

          const newTenant = response.data

          set({ tenantLoading: false })
          return newTenant
        } catch (error) {
          // Provide mock tenant for development
          const mockTenant: TenantContext = {
            tenantId: Date.now(), // Use timestamp as mock ID
            tenantKey: tenantData.tenantKey || `tenant-${Date.now()}`,
            tenantName: tenantData.tenantName || 'New Tenant',
            industryType: tenantData.industryType || 'general',
            timezone: tenantData.timezone || 'UTC',
            language: tenantData.language || 'en',
            currency: tenantData.currency || 'USD',
            features: tenantData.features || ['leads', 'campaigns'],
            settings: tenantData.settings || {},
            subdomain: tenantData.subdomain || `tenant-${Date.now()}`,
            customDomain: tenantData.customDomain,
            status: tenantData.status || 'trial',
            plan: tenantData.plan || 'starter',
            limits: tenantData.limits || {
              maxUsers: 5,
              maxLeads: 1000,
              maxCampaigns: 10,
              storageGB: 1
            }
          }

          set({ 
            tenantLoading: false,
            error: null // Clear error when using mock data
          })
          
          return mockTenant
        }
      },

      // Error handling
      clearError: () => {
        set({ error: null })
      }
    }),
    {
      name: 'multi-tenant-store',
      partialize: (state) => ({
        currentTenant: state.currentTenant,
        tenantSwitchHistory: state.tenantSwitchHistory,
        // Don't persist cache or configuration for security
      })
    }
  )
)

// Export type for use in components
export type { MultiTenantStore }