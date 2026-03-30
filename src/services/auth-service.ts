/**
 * Authentication Service
 * Handles all authentication-related API calls
 */

import { apiClient, API_CONFIG, handleApiError } from '@/lib/api-client'
import type { 
  LoginRequest, 
  AuthResponse, 
  TokenRefreshRequest, 
  TokenRevokeRequest,
  AuthUser
} from '@/types'
import type { ApiError } from '@/lib/api-client'

export class AuthService {
  /**
   * Authenticate tenant user
   * @param credentials User login credentials with tenant key
   * @returns Authentication response with tokens and user info
   */
  static async loginTenant(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>(
        API_CONFIG.ENDPOINTS.AUTH.LOGIN,
        credentials
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Authenticate platform admin user
   * @param credentials User login credentials (no tenant key required)
   * @returns Authentication response with tokens and user info
   */
  static async loginPlatform(credentials: Omit<LoginRequest, 'tenantKey'>): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>(
        API_CONFIG.ENDPOINTS.AUTH.PLATFORM_LOGIN,
        credentials
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Logout user and invalidate tokens
   * @param accessToken Current access token
   */
  static async logout(accessToken: string): Promise<void> {
    try {
      await apiClient.post(
        API_CONFIG.ENDPOINTS.AUTH.LOGOUT,
        {},
        {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        }
      )
    } catch (error) {
      // Don't throw error for logout - continue with local cleanup
    }
  }

  /**
   * Refresh access token using refresh token
   * @param refreshTokenRequest Refresh token request
   * @returns New authentication response with refreshed tokens
   */
  static async refreshToken(refreshTokenRequest: TokenRefreshRequest): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>(
        API_CONFIG.ENDPOINTS.AUTH.REFRESH,
        refreshTokenRequest
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Revoke a specific token
   * @param revokeRequest Token revocation request
   */
  static async revokeToken(revokeRequest: TokenRevokeRequest): Promise<void> {
    try {
      await apiClient.post(
        API_CONFIG.ENDPOINTS.AUTH.REVOKE,
        revokeRequest
      )
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Revoke all tokens for a user session
   * @param sessionId Session identifier
   * @param reason Revocation reason
   */
  static async revokeSession(sessionId: string, reason: string = 'user_request'): Promise<void> {
    try {
      const params = new URLSearchParams({
        sessionId,
        reason
      })
      
      await apiClient.post(`${API_CONFIG.ENDPOINTS.AUTH.REVOKE_SESSION}?${params}`)
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Check authentication service health
   * @returns Service health status
   */
  static async checkHealth(): Promise<{ message: string }> {
    try {
      const response = await apiClient.get<{ message: string }>(
        API_CONFIG.ENDPOINTS.AUTH.HEALTH
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Validate token format (basic client-side validation)
   * @param token JWT token string
   * @returns Whether token has valid JWT format
   */
  static validateTokenFormat(token: string): boolean {
    if (!token) return false
    
    const parts = token.split('.')
    return parts.length === 3
  }

  /**
   * Decode JWT token payload (without verification)
   * WARNING: This is for client-side convenience only. Never trust decoded data for security decisions.
   * @param token JWT token string
   * @returns Decoded payload or null if invalid
   */
  static decodeTokenPayload(token: string): any | null {
    if (!this.validateTokenFormat(token)) return null
    
    try {
      const payload = token.split('.')[1]
      const decoded = atob(payload)
      return JSON.parse(decoded)
    } catch (error) {
      return null
    }
  }

  /**
   * Check if token is expired (client-side check only)
   * @param token JWT token string
   * @returns Whether token appears to be expired
   */
  static isTokenExpired(token: string): boolean {
    const payload = this.decodeTokenPayload(token)
    if (!payload || !payload.exp) return true
    
    const currentTime = Math.floor(Date.now() / 1000)
    return payload.exp < currentTime
  }

  /**
   * Extract user information from token payload
   * @param token JWT token string
   * @returns User information or null if invalid
   */
  static extractUserFromToken(token: string): Partial<AuthUser> | null {
    const payload = this.decodeTokenPayload(token)
    if (!payload) return null
    
    return {
      id: payload.userId || payload.sub,
      username: payload.username,
      email: payload.email,
      userType: payload.userType,
      tenantId: payload.tenantId,
      tenantKey: payload.tenantKey
    }
  }
}

export default AuthService