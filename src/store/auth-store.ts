import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuthState, AuthUser as BaseAuthUser, LoginCredentials } from '@/types'
// Extend AuthUser type to include languages
type AuthUser = BaseAuthUser & {
  languages?: Language[];
};
import type { UserType, TenantContext } from '@/types/store-types'
import { apiClient, handleApiError, API_CONFIG } from '@/lib/api-client'
import type { ApiError } from '@/lib/api-client'
import { useMultiTenantStore } from './multi-tenant-store'
import { useRolePermissionStore } from './role-permission-store'
import { useRealTimeStore } from './real-time-store'
import UserService from '@/services/user-service'

/**
 * Authentication Store Actions
 */
interface AuthActions {
  // Authentication actions
  login: (credentials: LoginCredentials) => Promise<void>
  logout: () => Promise<void>
  refreshTokens: () => Promise<void>
  revokeToken: (token: string, tokenTypeHint?: 'access_token' | 'refresh_token') => Promise<void>
  revokeSession: (sessionId: string, reason?: string) => Promise<void>

  // Enhanced multi-tenant actions
  switchTenant: (tenantId: number) => Promise<void>
  initializeUserContext: () => Promise<void>

  // State management actions
  setUser: (user: AuthUser | null) => void
  setTokens: (accessToken: string | null, refreshToken: string | null) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  clearAuth: () => void

  // Enhanced utility actions
  isTokenExpired: () => boolean
  checkAuthStatus: () => Promise<void>
  hasRole: (roleType: UserType) => boolean
  isTenantUser: () => boolean
  isPlatformUser: () => boolean
  getUserId: () => number | null
  getTenantId: () => number | null

  // Forgot password actions
  forgotPassword: (payload: { email: string }) => Promise<{ success: boolean; error?: string }>
  verifyOtp: (payload: { email: string; otp: string }) => Promise<{ success: boolean; error?: string }>
  resetPassword: (payload: {
    email: string;
    otp: string;
    newPassword: string;
  }) => Promise<{ success: boolean; error?: string }>
}


/**
 * Language interface for supported languages
 */
export interface Language {
  code: string;
  name: string;
  direction: 'ltr' | 'rtl';
}

/**
 * AuthApiResponse type (extend as needed)
 */
interface AuthApiResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  sessionId: string;
  user: any;
  permissions?: any[];
  languages?: Language[];
}

/**
 * Complete Authentication Store Interface
 */
export interface AuthStore extends AuthState, AuthActions { }

/**
 * Token Storage Helper Functions
 */
const TOKEN_STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  TOKEN_EXPIRY: 'token_expiry',
  SESSION_ID: 'session_id'
} as const

const setTokenInStorage = (key: string, value: string | null) => {
  if (value) {
    localStorage.setItem(key, value)
  } else {
    localStorage.removeItem(key)
  }
}

const getTokenFromStorage = (key: string): string | null => {
  return localStorage.getItem(key)
}

const clearTokenStorage = () => {
  Object.values(TOKEN_STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key)
  })
}

/**
 * Calculate token expiry time
 */
const calculateExpiryTime = (expiresIn: number): number => {
  return Date.now() + (expiresIn * 1000) - 60000 // Subtract 1 minute buffer
}

/**
 * Map backend user types to frontend user types
 * This provides compatibility between backend enum values and frontend expectations
 */
const mapUserType = (backendUserType: string, userEmail?: string): UserType => {
  // Handle direct mappings first
  const directMappings: Record<string, UserType> = {
    'PLATFORM_USER': 'PLATFORM_ADMIN', // Default platform users are admins
    'PLATFORM': 'PLATFORM_ADMIN',
    'TENANT_USER': 'TENANT_USER',
    'TENANT': 'TENANT_USER'
  }

  // Check for direct mapping
  if (directMappings[backendUserType]) {
    // Special case for platform admin identification
    if (backendUserType === 'PLATFORM_USER' || backendUserType === 'PLATFORM') {
      // If email suggests super admin or specific role, map accordingly
      if (userEmail?.includes('admin@platform') || userEmail?.includes('superadmin')) {
        return 'PLATFORM_ADMIN'
      }
      return 'PLATFORM_ADMIN'
    }

    return directMappings[backendUserType]
  }

  // If already a valid frontend type, return as-is
  const validFrontendTypes: UserType[] = [
    'SUPER_ADMIN', 'PLATFORM_ADMIN', 'TEMPLATE_DESIGNER', 'PLATFORM_SUPPORT',
    'TENANT_ADMIN', 'DEPARTMENT_MANAGER', 'TENANT_USER', 'MARKETING_TEAM'
  ]

  if (validFrontendTypes.includes(backendUserType as UserType)) {
    return backendUserType as UserType
  }

  // Fallback mapping based on email patterns
  if (userEmail) {
    if (userEmail.includes('@platform.') || userEmail.includes('admin@')) {
      return 'PLATFORM_ADMIN'
    }
  }

  // Default fallback
  // console.warn(`Unknown user type ${backendUserType}, defaulting to TENANT_USER`)
  return 'TENANT_USER'
}

/**
 * Authentication Store Implementation
 */
export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      accessToken: null,
      refreshToken: null,
      sessionId: null,
      isAuthenticated: false,
      isLoading: true, // Start as loading to prevent race conditions
      error: null,

      // Authentication actions
      login: async (credentials: LoginCredentials) => {
        set({ isLoading: true, error: null })

        try {
          const endpoint = credentials.tenantKey
            ? API_CONFIG.ENDPOINTS.AUTH.LOGIN
            : API_CONFIG.ENDPOINTS.AUTH.PLATFORM_LOGIN

          const response = await apiClient.post<AuthApiResponse>(endpoint, {
            email: credentials.email,
            password: credentials.password,
            ...(credentials.tenantKey && { tenantKey: credentials.tenantKey })
          })

          const authData = response.data
          const expiryTime = calculateExpiryTime(authData.expiresIn)

          // Map user type for compatibility and add permissions, languages, dateFormat, and timeFormat
          const mappedUser: AuthUser = {
            ...authData.user,
            userType: mapUserType(authData.user.userType, authData.user.email),
            permissions: authData.permissions || [],
            languages: Array.isArray(authData.languages) ? authData.languages : [],
            dateFormat: authData.user.dateFormat || 'DD/MM/YYYY',
            timeFormat: authData.user.timeFormat || '24',
          }
          // Store tokens
          setTokenInStorage(TOKEN_STORAGE_KEYS.ACCESS_TOKEN, authData.accessToken)
          setTokenInStorage(TOKEN_STORAGE_KEYS.REFRESH_TOKEN, authData.refreshToken)
          setTokenInStorage(TOKEN_STORAGE_KEYS.SESSION_ID, authData.sessionId)
          setTokenInStorage(TOKEN_STORAGE_KEYS.TOKEN_EXPIRY, expiryTime.toString())

          // Update store state
          set({
            user: { ...mappedUser },
            accessToken: authData.accessToken,
            refreshToken: authData.refreshToken,
            sessionId: authData.sessionId,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          })
          // Initialize user context after successful login
          await get().initializeUserContext()

        } catch (error) {
          const errorMessage = handleApiError(error as ApiError)
          set({
            user: null,
            accessToken: null,
            refreshToken: null,
            sessionId: null,
            isAuthenticated: false,
            isLoading: false,
            error: errorMessage,
          })
          clearTokenStorage()
          throw error
        }
      },

      logout: async () => {
        set({ isLoading: true })

        try {
          const { accessToken } = get()

          if (accessToken) {
            await apiClient.post(API_CONFIG.ENDPOINTS.AUTH.LOGOUT, {}, {
              headers: {
                Authorization: `Bearer ${accessToken}`
              }
            })
          }
        } catch (error) {
          // Continue with logout even if server request fails
        } finally {
          // Clear local state and storage
          get().clearAuth()
        }
      },

      refreshTokens: async () => {
        const { refreshToken: currentRefreshToken } = get()

        if (!currentRefreshToken) {
          throw new Error('No refresh token available')
        }

        set({ isLoading: true, error: null })

        try {
          const response = await apiClient.post<AuthApiResponse>(API_CONFIG.ENDPOINTS.AUTH.REFRESH, {
            refreshToken: currentRefreshToken
          })

          const authData = response.data
          const expiryTime = calculateExpiryTime(authData.expiresIn)

          // Keep existing permissions since refresh doesn't return permissions object
          const permissions = get().user?.permissions || []
          const languages = get().user?.languages || []

          // Map user type for compatibility and add permissions, dateFormat, and timeFormat
          const mappedUser = {
            ...authData.user,
            userType: mapUserType(authData.user.userType, authData.user.email),
            permissions,
            languages,
            dateFormat: authData.user.dateFormat || get().user?.dateFormat || 'DD/MM/YYYY',
            timeFormat: authData.user.timeFormat || get().user?.timeFormat || '24',
          }

          // Update tokens
          setTokenInStorage(TOKEN_STORAGE_KEYS.ACCESS_TOKEN, authData.accessToken)
          setTokenInStorage(TOKEN_STORAGE_KEYS.REFRESH_TOKEN, authData.refreshToken)
          setTokenInStorage(TOKEN_STORAGE_KEYS.TOKEN_EXPIRY, expiryTime.toString())

          set({
            accessToken: authData.accessToken,
            refreshToken: authData.refreshToken,
            user: mappedUser,
            isLoading: false,
            error: null
          })

        } catch (error) {
          // If refresh fails, clear authentication
          const errorMessage = handleApiError(error as ApiError)
          get().clearAuth()
          set({ error: errorMessage })
          throw error
        }
      },

      revokeToken: async (token: string, tokenTypeHint?: 'access_token' | 'refresh_token') => {
        try {
          await apiClient.post(API_CONFIG.ENDPOINTS.AUTH.REVOKE, {
            token,
            tokenTypeHint
          })
        } catch (error) {
          throw error
        }
      },

      revokeSession: async (sessionId: string, reason: string = 'user_request') => {
        try {
          await apiClient.post(`${API_CONFIG.ENDPOINTS.AUTH.REVOKE_SESSION}?sessionId=${sessionId}&reason=${reason}`)
        } catch (error) {
          throw error
        }
      },

      // State management actions
      setUser: (user: AuthUser | null) => {
        set({ user, isAuthenticated: !!user })
      },

      setTokens: (accessToken: string | null, refreshToken: string | null) => {
        setTokenInStorage(TOKEN_STORAGE_KEYS.ACCESS_TOKEN, accessToken)
        setTokenInStorage(TOKEN_STORAGE_KEYS.REFRESH_TOKEN, refreshToken)
        set({ accessToken, refreshToken })
      },

      setLoading: (isLoading: boolean) => {
        set({ isLoading })
      },

      setError: (error: string | null) => {
        set({ error })
      },

      clearAuth: () => {
        clearTokenStorage()
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          sessionId: null,
          isAuthenticated: false,
          isLoading: false,
          error: null
        })

        try {
          useMultiTenantStore.getState().clearTenantCache()
          useRolePermissionStore.getState().clearPermissionCache()
          useRealTimeStore.getState().disconnectAll()
          UserService.clearCache()
        } catch (error) {
        }
      },

      // Utility actions
      isTokenExpired: () => {
        const expiryTime = getTokenFromStorage(TOKEN_STORAGE_KEYS.TOKEN_EXPIRY)
        if (!expiryTime) return true
        return Date.now() >= parseInt(expiryTime)
      },

      checkAuthStatus: async () => {
        const storedAccessToken = getTokenFromStorage(TOKEN_STORAGE_KEYS.ACCESS_TOKEN)
        const storedRefreshToken = getTokenFromStorage(TOKEN_STORAGE_KEYS.REFRESH_TOKEN)
        const storedSessionId = getTokenFromStorage(TOKEN_STORAGE_KEYS.SESSION_ID)

        if (!storedAccessToken || !storedRefreshToken) {
          get().clearAuth()
          return
        }

        // Check if token is expired
        const isExpired = get().isTokenExpired()

        if (isExpired) {
          try {
            await get().refreshTokens()
          } catch (error) {
            get().clearAuth()
          }
        } else {
          // Token is still valid, restore state
          let userInfo = null
          try {
            // Decode JWT payload to get user info
            const tokenPayload = JSON.parse(atob(storedAccessToken.split('.')[1]))

            const rawUserInfo = {
              id: tokenPayload.user_id,
              username: tokenPayload.username || tokenPayload.preferred_username,
              email: tokenPayload.email,
              userType: tokenPayload.userType || 'TENANT_USER',
              tenantId: tokenPayload.tenantId || tokenPayload.tenant_id,
              tenantKey: tokenPayload.tenantKey,
              firstName: tokenPayload.firstName,
              lastName: tokenPayload.lastName,
              language: tokenPayload.language,
              timezone: tokenPayload.timezone,
              currency: tokenPayload.currency,
              dateFormat: tokenPayload.dateFormat,
              timeFormat: tokenPayload.timeFormat,
            }

            // MERGE: Keep existing user fields that aren't in the JWT
            // permissions and languages are usually not in the JWT
            const existingUser = get().user || {} as any
            const permissions = existingUser.permissions || []
            const languages = existingUser.languages || []
            
            userInfo = {
              ...existingUser,
              ...rawUserInfo,
              userType: mapUserType(rawUserInfo.userType as string, rawUserInfo.email as string),
              permissions,
              languages,
              // Explicitly preserve preferences if JWT lacks them
              dateFormat: rawUserInfo.dateFormat || existingUser.dateFormat || 'DD/MM/YYYY',
              timeFormat: rawUserInfo.timeFormat || existingUser.timeFormat || '24',
              language: rawUserInfo.language || existingUser.language,
              timezone: rawUserInfo.timezone || existingUser.timezone,
              tenantKey: rawUserInfo.tenantKey || existingUser.tenantKey,
            }

          } catch (error) {
            // If token decode fails, clear auth
            get().clearAuth()
            return
          }

          // CRITICAL FIX: Ensure user info is valid before setting state
          if (!userInfo || !userInfo.id || !userInfo.email) {
            get().clearAuth()
            return
          }

          // Set the complete auth state
          set({
            user: userInfo,
            accessToken: storedAccessToken,
            refreshToken: storedRefreshToken,
            sessionId: storedSessionId,
            isAuthenticated: true, // Force to true if we have valid user info
            isLoading: false,
            error: null
          })

          // Initialize user context after authentication is restored
          try {
            await get().initializeUserContext()
          } catch (error) {
            // Don't clear auth on context init failure, just log the error
          }
        }
      },

      // Enhanced multi-tenant actions
      switchTenant: async (tenantId: number) => {
        const { user } = get()

        if (!user) {
          throw new Error('User must be authenticated to switch tenants')
        }

        // Only platform users can switch tenants
        if (!get().isPlatformUser()) {
          throw new Error('Only platform users can switch tenants')
        }

        set({ isLoading: true, error: null })

        try {
          // Call tenant switch API
          const response = await apiClient.post<TenantContext>(
            API_CONFIG.ENDPOINTS.TENANT_MANAGEMENT.SWITCH_TENANT,
            { tenantId }
          )

          const tenantContext = response.data

          // Clear UserService cache on tenant switch
          UserService.clearCache()

          // Update multi-tenant store
          useMultiTenantStore.getState().setCurrentTenant(tenantContext)

          // Reload permissions for the new tenant context
          await useRolePermissionStore.getState().loadUserPermissions(user.id)

          // Connect to tenant-specific real-time updates
          if (tenantId > 0) {
            await useRealTimeStore.getState().connectToTenant(tenantId)
          }

          set({ isLoading: false })

        } catch (error) {
          const errorMessage = handleApiError(error as ApiError)
          set({
            error: errorMessage,
            isLoading: false
          })
          throw error
        }
      },

      initializeUserContext: async () => {
        const { user } = get()

        if (!user) {
          return
        }

        try {
          // Load user permissions
          await useRolePermissionStore.getState().loadUserPermissions(user.id)

          // Initialize tenant context if user is tenant-scoped
          if (user.tenantId) {
            const tenantContext: TenantContext = {
              tenantId: user.tenantId,
              tenantKey: user.tenantKey || '',
              tenantName: '', // Would be loaded from API
              industryType: '',
              timezone: user.timezone || 'UTC',
              language: user.language || 'en',
              currency: user.currency || 'USD',
              features: [],
              settings: {},
              subdomain: '',
              status: 'active',
              plan: 'starter',
              limits: {
                maxUsers: 50,
                maxLeads: 10000,
                maxCampaigns: 10,
                storageGB: 5
              }
            }

            useMultiTenantStore.getState().setCurrentTenant(tenantContext)

            // Connect to tenant real-time updates
            await useRealTimeStore.getState().connectToTenant(user.tenantId)
          } else if (get().isPlatformUser()) {
            // Connect to global real-time updates for platform users
            await useRealTimeStore.getState().connectGlobal()
          }

        } catch (error) {
        }
      },

      // Enhanced utility actions
      hasRole: (roleType: UserType) => {
        const { user } = get()
        return user?.userType === roleType
      },

      isTenantUser: () => {
        const { user } = get()
        return !!(user?.userType && ['TENANT_ADMIN', 'DEPARTMENT_MANAGER', 'TENANT_USER', 'MARKETING_TEAM', 'SUBSCRIBER'].includes(user.userType))
      },

      isPlatformUser: () => {
        const { user } = get()
        return !!(user?.userType && ['SUPER_ADMIN', 'PLATFORM_ADMIN', 'TEMPLATE_DESIGNER', 'PLATFORM_SUPPORT'].includes(user.userType))
      },

      getUserId: () => {
        const { user } = get()
        return user?.id || null
      },

      getTenantId: () => {
        const { user } = get()
        return user?.tenantId || null
      },

      // Forgot password actions
      forgotPassword: async (payload: { email: string }) => {
        set({ isLoading: true, error: null })

        try {
          const endpoint = API_CONFIG.ENDPOINTS.AUTH.FORGOT_PASSWORD;

          const response = await apiClient.post(endpoint, payload);

          // Handle response based on its actual type
          if (response && typeof response === 'object' && 'success' in response) {
            return response as { success: boolean; error?: string }
          }

          // If response is successful but has no explicit success field, consider it success
          return { success: true }
        } catch (error) {
          const errorMessage = handleApiError(error as ApiError)
          set({ error: errorMessage })
          return { success: false, error: errorMessage }
        } finally {
          set({ isLoading: false })
        }
      },

      verifyOtp: async (payload: { email: string; otp: string }) => {
        set({ isLoading: true, error: null })

        try {
          const endpoint = API_CONFIG.ENDPOINTS.AUTH.VERIFY_OTP;

          const response = await apiClient.post(endpoint, payload);

          // Handle response based on its actual type
          if (response && typeof response === 'object' && 'success' in response) {
            return response as { success: boolean; error?: string }
          }

          // If response is successful but has no explicit success field, consider it success
          return { success: true }
        } catch (error) {
          const errorMessage = handleApiError(error as ApiError)
          set({ error: errorMessage })
          return { success: false, error: errorMessage }
        } finally {
          set({ isLoading: false })
        }
      },

      resetPassword: async (payload: { email: string; otp: string; newPassword: string }) => {
        set({ isLoading: true, error: null })

        try {
          const endpoint = API_CONFIG.ENDPOINTS.AUTH.RESET_PASSWORD;

          const response = await apiClient.post(endpoint, payload);

          // Handle response based on its actual type
          if (response && typeof response === 'object' && 'success' in response) {
            return response as { success: boolean; error?: string }
          }

          // If response is successful but has no explicit success field, consider it success
          return { success: true }
        } catch (error) {
          const errorMessage = handleApiError(error as ApiError)
          set({ error: errorMessage })
          return { success: false, error: errorMessage }
        } finally {
          set({ isLoading: false })
        }
      }
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({
        user: state.user,
        // Don't persist tokens in Zustand - use localStorage directly for security
      })
    }
  )
)

// Clear UserService cache whenever auth state changes (handles cross-tab sync)
useAuthStore.subscribe((state, prevState) => {
  if (
    state.user?.id !== prevState.user?.id ||
    state.user?.tenantId !== prevState.user?.tenantId ||
    state.isAuthenticated !== prevState.isAuthenticated
  ) {
    UserService.clearCache();
  }
});
