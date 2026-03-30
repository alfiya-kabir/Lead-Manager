/**
 * API Client Configuration
 * Handles HTTP requests to the backend services with automatic token management
 */

import { getApiBaseUrl, getApiTimeout } from './config'
import { useLanguageStore } from '@/store/language-store'

// API Configuration
export const API_CONFIG = {
  BASE_URL: getApiBaseUrl(),
  TIMEOUT: getApiTimeout(),
  ENDPOINTS: {
    AUTH: {
      LOGIN: '/api/auth/tenant/login',
      PLATFORM_LOGIN: '/api/auth/platform/login',
      LOGOUT: '/api/auth/logout',
      REFRESH: '/api/auth/refresh',
      REVOKE: '/api/auth/revoke',
      REVOKE_SESSION: '/api/auth/revoke-session',
      HEALTH: '/api/auth/health',
      USER_PERMISSIONS: '/api/auth/permissions',
      FORGOT_PASSWORD: '/api/auth/forgot-password',
      VERIFY_OTP: '/api/auth/validate-otp',
      RESET_PASSWORD: '/api/auth/reset-password'
    },
    LEADS: {
      BASE: '/api/leads',
      BY_ID: (id: number) => `/api/leads/${id}`,
      SEARCH: '/api/leads/search',
      BULK_DELETE: '/api/leads/bulk-delete',
      BULK_UPDATE: '/api/leads/bulk-update',
      BULK_ASSIGN: '/api/leads/bulk-assign',
      BULK_STATUS_UPDATE: '/api/leads/bulk-status-update'
    },
    PLATFORM_ADMIN: {
      BASE: '/api/platform-admin',
      METRICS: '/api/platform-admin/metrics',
      TENANT_ANALYTICS: '/api/platform-admin/tenant-analytics',
      SYSTEM_ALERTS: '/api/platform-admin/system-alerts',
      TENANTS: '/api/platform-admin/tenants',
      SECURITY: {
        AUDIT_LOGS: '/api/platform-admin/security/audit-logs',
        SECURITY_EVENTS: '/api/platform-admin/security/events',
        COMPLIANCE_REPORTS: '/api/platform-admin/security/compliance',
        USER_SESSIONS: '/api/platform-admin/security/sessions',
        SECURITY_METRICS: '/api/platform-admin/security/metrics'
      }
    },
    TENANT_MANAGEMENT: {
      TENANT: '/api/tenant-management/tenant',
      CONFIG: '/api/tenant-management/config',
      FIELD_SCHEMAS: '/api/tenant-management/field-schemas',
      SWITCH_TENANT: '/api/tenant-management/switch-tenant'
    },
    TEMPLATES: {
      BASE: '/api/platform/templates',
      BY_ID: (id: number) => `/api/platform/templates/${id}`,
      DEPLOY: (id: number) => `/api/platform-admin/templates/${id}/deploy`,
      SEARCH: '/api/platform-admin/templates/search',
      PREVIEW: (id: number) => `/api/platform-admin/templates/${id}/preview`,
      USAGE: (id: number) => `/api/platform-admin/templates/${id}/usage`,
      VALIDATE: '/api/platform-admin/templates/validate'
    },
    TENANT_ADMIN: {
      BASE: '/api/platform-admin/tenants',
      BY_ID: (id: number) => `/api/platform-admin/tenants/${id}`,
      PROVISION: '/api/platform-admin/tenants/provision',
      ASSIGN_TEMPLATE: (id: number) => `/api/platform-admin/tenants/${id}/assign-template`,
      HEALTH: (id: number) => `/api/platform-admin/tenants/${id}/health`,
      USERS: (id: number) => `/api/platform-admin/tenants/${id}/users`,
      CREATE_USER: (id: number) => `/api/platform-admin/tenants/${id}/users`
    }
  }
} as const

// Extend RequestInit to include our custom flag
interface CustomRequestInit extends RequestInit {
  __isFormData?: boolean;
}

// Response types
export interface ApiResponse<T = unknown> {
  success: boolean
  data: T
  message?: string
  errorCode?: string
  status?:string
}

export interface ApiError {
  message: string
  errorCode?: string
  status?: number
}

// HTTP client class
export class ApiClient {
  private baseURL: string
  private timeout: number
  private refreshTokenPromise: Promise<string> | null = null
  private requestCount: number = 0
  private failureCount: number = 0

  constructor(baseURL: string = API_CONFIG.BASE_URL, timeout: number = API_CONFIG.TIMEOUT) {
    this.baseURL = baseURL
    this.timeout = timeout
  }

  getStats() {
    return {
      totalRequests: this.requestCount,
      totalFailures: this.failureCount,
      successRate: this.requestCount > 0 ? ((this.requestCount - this.failureCount) / this.requestCount) * 100 : 0
    }
  }

  /**
   * Clear all authentication data and dispatch auth-failure event
   */
  private clearAuthData(): void {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('token_expiry')
    localStorage.removeItem('session_id')
    window.dispatchEvent(new CustomEvent('auth-failure'))
  }

  /**
   * Refresh token with promise caching (singleton pattern)
   */
  private async refreshToken(): Promise<string> {
    // Return existing refresh promise if one is in progress
    if (this.refreshTokenPromise) {
      return this.refreshTokenPromise
    }

    // Create new refresh promise
    this.refreshTokenPromise = (async (): Promise<string> => {
      try {
        const refreshToken = localStorage.getItem('refresh_token')
        if (!refreshToken) {
          throw new Error('No refresh token available')
        }

        const response = await fetch(`${this.baseURL}${API_CONFIG.ENDPOINTS.AUTH.REFRESH}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ refreshToken })
        })

        if (!response.ok) {
          throw new Error('Token refresh failed')
        }

        const data = await response.json()
        
        if (data.success && data.data) {
          const authData = data.data
          localStorage.setItem('access_token', authData.accessToken)
          localStorage.setItem('refresh_token', authData.refreshToken)
          
          // Calculate and store expiry time
          const expiryTime = Date.now() + (authData.expiresIn * 1000) - 60000
          localStorage.setItem('token_expiry', expiryTime.toString())
          
          return authData.accessToken
        } else {
          throw new Error('Invalid refresh response')
        }
      } catch (error) {
        // Clear auth data on refresh failure
        this.clearAuthData()
        throw error
      } finally {
        // Always clear the promise so future requests can trigger a new refresh
        this.refreshTokenPromise = null
      }
    })()

    return this.refreshTokenPromise
  }

  /**
   * Get valid token, refreshing if expired
   */
  private async getValidToken(): Promise<string | null> {
    const token = localStorage.getItem('access_token')
    const expiryTime = localStorage.getItem('token_expiry')
    
    // If no token, return null
    if (!token) return null
    
    // Check if token is expired
    const isTokenExpired = expiryTime ? Date.now() >= parseInt(expiryTime) : false
    
    // If token is valid, return it
    if (!isTokenExpired) return token
    
    // Token is expired, try to refresh
    try {
      return await this.refreshToken()
    } catch (error) {
      // Refresh failed, return null
      return null
    }
  }

  private async request<T>(
    endpoint: string,
    options: CustomRequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`
    this.requestCount++
    
    const makeRequest = async (token?: string): Promise<ApiResponse<T>> => {
      // Default headers
      const headers: Record<string, string> = {
        ...(options.headers as Record<string, string> || {})
      }

      // Only set Content-Type for non-FormData requests
      if (!options.__isFormData) {
        headers['Content-Type'] = 'application/json'
      }

      // Add token for authenticated requests
      if (token && !endpoint.includes('/login') && !endpoint.includes('/refresh')) {
        headers.Authorization = `Bearer ${token}`

        // Get language for request
        const { language } = useLanguageStore.getState();
        headers['Accept-Language'] = language || 'en'
      }

      // Remove internal flag before making request
      const { __isFormData, ...cleanOptions } = options

      const config: RequestInit = {
        ...cleanOptions,
        headers,
        signal: AbortSignal.timeout(this.timeout)
      }

      const response = await fetch(url, config)
      const responseText = await response.text();
      const data = responseText ? JSON.parse(responseText) : {};

      if (!response.ok) {
        this.failureCount++
        throw {
          message: data.message || 'Request failed',
          errorCode: data.errorCode,
          status: response.status
        } as ApiError
      }

      return data as ApiResponse<T>
    }

    try {
      // Get valid token for authenticated endpoints
      let token: string | null = null
      const isPublicEndpoint = 
        endpoint.includes('/login') || 
        endpoint.includes('/refresh') || 
        endpoint.includes('/forgot-password') || 
        endpoint.includes('/validate-otp') || 
        endpoint.includes('/reset-password')

      if (!isPublicEndpoint) {
        token = await this.getValidToken()
        
        // If token is null after trying to refresh, user is logged out
        if (!token) {
          throw {
            message: 'Authentication required',
            status: 401
          } as ApiError
        }
      }

      // Make the request
      return await makeRequest(token || undefined)

    } catch (error) {
      this.failureCount++
      
      // Handle 401 responses
      if (error && typeof error === 'object' && 'status' in error && error.status === 401) {
        // For authenticated endpoints, try to refresh and retry once
        if (!endpoint.includes('/login') && !endpoint.includes('/refresh')) {
          try {
            const newToken = await this.refreshToken()
            return await makeRequest(newToken)
          } catch (refreshError) {
            // Refresh failed, throw the original 401 error
            // (auth data has already been cleared by refreshToken)
            throw error
          }
        }
      }

      if (error instanceof DOMException && error.name === 'TimeoutError') {
        throw {
          message: 'Request timeout',
          status: 408
        } as ApiError
      }

      // Re-throw API errors
      if (error && typeof error === 'object' && 'message' in error) {
        throw error as ApiError
      }

      // Network or other errors
      throw {
        message: 'Network error occurred. Please check your connection and try again.',
        status: 0
      } as ApiError
    }
  }

  async get<T>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'GET' })
  }

  async post<T>(endpoint: string, data?: unknown, options?: RequestInit): Promise<ApiResponse<T>> {
    const isFormData = data instanceof FormData;
    
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: isFormData ? data : (data ? JSON.stringify(data) : undefined),
      __isFormData: isFormData
    })
  }

  async put<T>(endpoint: string, data?: unknown, options?: RequestInit): Promise<ApiResponse<T>> {
    const isFormData = data instanceof FormData;
    
    return this.request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: isFormData ? data : (data ? JSON.stringify(data) : undefined),
      __isFormData: isFormData
    })
  }

  async delete<T>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' })
  }

  async patch<T>(endpoint: string, data?: unknown, options?: RequestInit): Promise<ApiResponse<T>> {
    const isFormData = data instanceof FormData;
    
    return this.request<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: isFormData ? data : (data ? JSON.stringify(data) : undefined),
      __isFormData: isFormData
    })
  }
}

// Create default API client instance
export const apiClient = new ApiClient()

// Helper function to handle API errors consistently
export function handleApiError(error: ApiError): string {
  // If there's a specific message from the API, use that first
  if (error.message) {
    return error.message;
  }
  
  // Otherwise, use error code mapping as fallback
  switch (error.errorCode) {
    case 'AUTH_001':
      return 'Invalid credentials. Please check your email and password.'
    case 'AUTH_002':
      return 'Logout failed. Please try again.'
    case 'AUTH_003':
      return 'Token refresh failed. Please log in again.'
    case 'AUTH_004':
      return 'Token revocation failed.'
    case 'AUTH_005':
      return 'Session revocation failed.'
    case 'PREFERENCES_NOT_SET':
      return 'Lead preferences are not set up.'
    case 'REG_001':
    case 'REG_002':
      return 'Registration failed. Please try again.'
    default:
      if (error.status === 401) {
        return 'Session expired. Please log in again.'
      }
      if (error.status === 403) {
        return 'Access denied. You do not have permission to perform this action.'
      }
      if (error.status === 404) {
        return 'Resource not found.'
      }
      if (error.status === 500) {
        return 'Server error. Please try again later.'
      }
      if (error.status === 0) {
        return 'Unable to connect to server. Please check your internet connection.'
      }
      return 'An unexpected error occurred.'
  }
}