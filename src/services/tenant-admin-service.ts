/**
 * Tenant Administration Service
 * Handles all tenant management API calls for platform admin operations
 */

import { apiClient, API_CONFIG, handleApiError } from '@/lib/api-client'
import type { ApiResponse, PaginatedResponse } from '@/types'
import type {
  TenantCreateRequest,
  TenantResponse,
  TenantProvisioningRequest,
  TenantProvisioningResult,
  TemplateAssignmentRequest,
  TenantUserCreateRequest,
  TenantHealthResponse
} from '@/types/tenant-types.ts'
import type { ApiError } from '@/lib/api-client'

export class TenantAdminService {
  /**
   * Get all tenants with optional pagination and filtering
   * @param params Query parameters for filtering and pagination
   * @returns Paginated list of tenants
   */
  static async getTenants(params?: {
    page?: number
    size?: number
    status?: string
    industry?: string
    search?: string
    sortBy?: string
    sortDirection?: 'asc' | 'desc'
  }): Promise<PaginatedResponse<TenantResponse>> {
    try {
      const queryParams = new URLSearchParams()
      
      if (params?.page) queryParams.append('page', params.page.toString())
      if (params?.size) queryParams.append('size', params.size.toString())
      if (params?.status) queryParams.append('status', params.status)
      if (params?.industry) queryParams.append('industry', params.industry)
      if (params?.search) queryParams.append('search', params.search)
      if (params?.sortBy) queryParams.append('sortBy', params.sortBy)
      if (params?.sortDirection) queryParams.append('sortDirection', params.sortDirection)

      const queryString = queryParams.toString()
      const endpoint = queryString ? `${API_CONFIG.ENDPOINTS.TENANT_ADMIN.BASE}?${queryString}` : API_CONFIG.ENDPOINTS.TENANT_ADMIN.BASE

      const response = await apiClient.get<PaginatedResponse<TenantResponse>>(endpoint)
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Get tenant by ID
   * @param id Tenant ID
   * @returns Tenant details
   */
  static async getTenantById(id: number): Promise<TenantResponse> {
    try {
      const response = await apiClient.get<TenantResponse>(
        API_CONFIG.ENDPOINTS.TENANT_ADMIN.BY_ID(id)
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Create a new tenant
   * @param tenantData Tenant creation data
   * @returns Created tenant
   */
  static async createTenant(tenantData: TenantCreateRequest): Promise<TenantResponse> {
    try {
      const response = await apiClient.post<TenantResponse>(
        API_CONFIG.ENDPOINTS.TENANT_ADMIN.BASE,
        tenantData
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Update an existing tenant
   * @param id Tenant ID
   * @param tenantData Tenant update data
   * @returns Updated tenant
   */
  static async updateTenant(id: number, tenantData: Partial<TenantCreateRequest>): Promise<TenantResponse> {
    try {
      const response = await apiClient.put<TenantResponse>(
        API_CONFIG.ENDPOINTS.TENANT_ADMIN.BY_ID(id),
        tenantData
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Delete a tenant
   * @param id Tenant ID
   */
  static async deleteTenant(id: number): Promise<void> {
    try {
      await apiClient.delete(API_CONFIG.ENDPOINTS.TENANT_ADMIN.BY_ID(id))
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Provision tenant infrastructure (database, schema, etc.)
   * @param provisioningRequest Tenant provisioning request
   * @returns Provisioning result
   */
  static async provisionTenant(provisioningRequest: TenantProvisioningRequest): Promise<TenantProvisioningResult> {
    try {
      const response = await apiClient.post<TenantProvisioningResult>(
        API_CONFIG.ENDPOINTS.TENANT_ADMIN.PROVISION,
        provisioningRequest
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Assign template to tenant
   * @param assignmentRequest Template assignment request
   * @returns Assignment result
   */
  static async assignTemplate(assignmentRequest: TemplateAssignmentRequest): Promise<{ message: string; assigned: boolean }> {
    try {
      const response = await apiClient.post<{ message: string; assigned: boolean }>(
        API_CONFIG.ENDPOINTS.TENANT_ADMIN.ASSIGN_TEMPLATE(assignmentRequest.tenantId),
        assignmentRequest
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Get tenant health status
   * @param id Tenant ID
   * @returns Tenant health information
   */
  static async getTenantHealth(id: number): Promise<TenantHealthResponse> {
    try {
      const response = await apiClient.get<TenantHealthResponse>(
        API_CONFIG.ENDPOINTS.TENANT_ADMIN.HEALTH(id)
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Get tenant users
   * @param id Tenant ID
   * @returns List of tenant users
   */
  static async getTenantUsers(id: number): Promise<Array<{
    id: number
    username: string
    email: string
    firstName?: string
    lastName?: string
    role: string
    isActive: boolean
    lastLoginAt?: string
    createdAt: string
  }>> {
    try {
      const response = await apiClient.get<Array<{
        id: number
        username: string
        email: string
        firstName?: string
        lastName?: string
        role: string
        isActive: boolean
        lastLoginAt?: string
        createdAt: string
      }>>(
        API_CONFIG.ENDPOINTS.TENANT_ADMIN.USERS(id)
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Create user for tenant
   * @param userRequest Tenant user creation request
   * @returns Created user
   */
  static async createTenantUser(userRequest: TenantUserCreateRequest): Promise<{
    id: number
    username: string
    email: string
    firstName?: string
    lastName?: string
    role: string
    isActive: boolean
  }> {
    try {
      const response = await apiClient.post<{
        id: number
        username: string
        email: string
        firstName?: string
        lastName?: string
        role: string
        isActive: boolean
      }>(
        API_CONFIG.ENDPOINTS.TENANT_ADMIN.CREATE_USER(userRequest.tenantId),
        userRequest
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Update tenant status (activate, suspend, deactivate)
   * @param id Tenant ID
   * @param status New status
   * @param reason Reason for status change
   * @returns Updated tenant
   */
  static async updateTenantStatus(
    id: number, 
    status: 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED', 
    reason?: string
  ): Promise<TenantResponse> {
    try {
      const response = await apiClient.put<TenantResponse>(
        `${API_CONFIG.ENDPOINTS.TENANT_ADMIN.BY_ID(id)}/status`,
        { status, reason }
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Get tenant analytics and metrics
   * @param id Tenant ID
   * @param period Analytics period
   * @returns Tenant analytics data
   */
  static async getTenantAnalytics(
    id: number, 
    period: 'day' | 'week' | 'month' | 'quarter' | 'year' = 'month'
  ): Promise<{
    tenantId: number
    period: string
    startDate: string
    endDate: string
    metrics: {
      totalLeads: number
      newLeads: number
      activeUsers: number
      storageUsed: number
      apiCallsCount: number
      conversionRate: number
    }
    chartData: Array<{
      date: string
      leads: number
      users: number
      storage: number
    }>
  }> {
    try {
      const response = await apiClient.get<{
        tenantId: number
        period: string
        startDate: string
        endDate: string
        metrics: {
          totalLeads: number
          newLeads: number
          activeUsers: number
          storageUsed: number
          apiCallsCount: number
          conversionRate: number
        }
        chartData: Array<{
          date: string
          leads: number
          users: number
          storage: number
        }>
      }>(
        `${API_CONFIG.ENDPOINTS.TENANT_ADMIN.BY_ID(id)}/analytics?period=${period}`
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Get tenant configuration
   * @param id Tenant ID
   * @returns Tenant configuration
   */
  static async getTenantConfiguration(id: number): Promise<{
    tenantId: number
    templateId?: number
    templateName?: string
    fieldSchema: Record<string, any>
    workflowConfiguration: Record<string, any>
    customizations: Record<string, any>
    features: Record<string, boolean>
  }> {
    try {
      const response = await apiClient.get<{
        tenantId: number
        templateId?: number
        templateName?: string
        fieldSchema: Record<string, any>
        workflowConfiguration: Record<string, any>
        customizations: Record<string, any>
        features: Record<string, boolean>
      }>(
        `${API_CONFIG.ENDPOINTS.TENANT_ADMIN.BY_ID(id)}/configuration`
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Update tenant configuration
   * @param id Tenant ID
   * @param configuration Configuration updates
   * @returns Updated configuration
   */
  static async updateTenantConfiguration(
    id: number, 
    configuration: {
      customizations?: Record<string, any>
      features?: Record<string, boolean>
      settings?: Record<string, any>
    }
  ): Promise<{ message: string; updated: boolean }> {
    try {
      const response = await apiClient.put<{ message: string; updated: boolean }>(
        `${API_CONFIG.ENDPOINTS.TENANT_ADMIN.BY_ID(id)}/configuration`,
        configuration
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Validate tenant key availability
   * @param tenantKey Tenant key to validate
   * @returns Availability status
   */
  static async validateTenantKey(tenantKey: string): Promise<{
    available: boolean
    suggestions?: string[]
    reason?: string
  }> {
    try {
      const response = await apiClient.get<{
        available: boolean
        suggestions?: string[]
        reason?: string
      }>(
        `${API_CONFIG.ENDPOINTS.TENANT_ADMIN.BASE}/validate-key?key=${encodeURIComponent(tenantKey)}`
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Get tenant activity logs
   * @param id Tenant ID
   * @param params Query parameters
   * @returns Activity logs
   */
  static async getTenantLogs(
    id: number, 
    params?: {
      limit?: number
      offset?: number
      level?: 'info' | 'warning' | 'error'
      startDate?: string
      endDate?: string
    }
  ): Promise<Array<{
    id: number
    timestamp: string
    level: 'info' | 'warning' | 'error'
    category: string
    message: string
    userId?: number
    metadata?: Record<string, any>
  }>> {
    try {
      const queryParams = new URLSearchParams()
      if (params?.limit) queryParams.append('limit', params.limit.toString())
      if (params?.offset) queryParams.append('offset', params.offset.toString())
      if (params?.level) queryParams.append('level', params.level)
      if (params?.startDate) queryParams.append('startDate', params.startDate)
      if (params?.endDate) queryParams.append('endDate', params.endDate)

      const queryString = queryParams.toString()
      const endpoint = `${API_CONFIG.ENDPOINTS.TENANT_ADMIN.BY_ID(id)}/logs${queryString ? `?${queryString}` : ''}`

      const response = await apiClient.get<Array<{
        id: number
        timestamp: string
        level: 'info' | 'warning' | 'error'
        category: string
        message: string
        userId?: number
        metadata?: Record<string, any>
      }>>(endpoint)
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }
}

export default TenantAdminService