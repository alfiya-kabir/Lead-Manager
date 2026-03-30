/**
 * Tenant Service
 * Handles all tenant management API operations for platform administrators
 */

import { apiClient } from '@/lib/api-client'
import { useAuthStore } from '@/store'
import type { DynamicFieldType } from '@/types/lead-types'
import type { TenantResponse, TenantCreateRequest } from '@/types/tenant-types.ts'

interface TenantSearchParams {
  page?: number
  size?: number
  status?: string
  search?: string
  sort?: 'asc' | 'desc'
}

interface TenantSearchResponse {
  content: TenantResponse[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  first: boolean
  last: boolean
  hasNext: boolean
  hasPrevious: boolean
  cardData?: {
    inactive: number,
    total: number,
    newThisMonth: number,
    active: number
  }
}

interface TenantStatusUpdateRequest {
  status: 'active' | 'suspended' | 'inactive' | 'provisioning'
}

interface TenantUserCreateRequest {
  email: string
  firstName: string
  lastName: string
  role: 'TENANT_ADMIN' | 'USER'
}

export interface StaticField {
  staticFieldName: string;
  staticFieldType: string;
  sortOrder: number;
  dataItem: { itemLabel: string; sortOrder: number }[];
  required?: boolean;
}

interface StaticFieldsResponse {
  staticField: StaticField[];
}

// New interface for the dynamic field items from the API response
interface DynamicFieldResponseItem {
  dynamicFieldType: DynamicFieldType;
  dataItem: { sortOrder: number; itemLabel: string }[];
  default: boolean;
  dynamicFieldName: string;
  sortOrder: number;
  required?: boolean;
}

export class TenantService {
  private static readonly BASE_PATH = '/api/platform-admin/tenants'

  /**
   * Get all tenants with optional filtering and pagination
   */
  static async getAllTenants(params: TenantSearchParams = {}): Promise<TenantSearchResponse> {
    const user = useAuthStore.getState().user

    const {
      page = 0,
      size = 20,
      status,
      search,
      sort = 'asc'
    } = params

    const searchParams = new URLSearchParams()
    searchParams.append('page', page.toString())
    searchParams.append('size', size.toString())

    if (status) searchParams.append('status', status)
    if (search) searchParams.append('search', search)
    if (sort) searchParams.append('sort', sort)

    const queryString = searchParams.toString()
    const url = `${this.BASE_PATH}?${queryString}`

    const headers: Record<string, string> = {}
    const response = await apiClient.get<TenantSearchResponse>(url, { headers })
    return response.data
  }


  /**
   * Get a specific tenant by ID
   */
  static async getTenantById(id: number): Promise<TenantResponse> {
    const response = await apiClient.get<TenantResponse>(`${this.BASE_PATH}/${id}`)
    return response.data
  }

  /**
   * Create a new tenant
   */
  static async createTenant(request: TenantCreateRequest): Promise<TenantResponse> {
    // Get user from auth store for headers
    const { useAuthStore } = await import('@/store/auth-store')
    const user = useAuthStore.getState().user

    // Prepare headers similar to getUsers in user-service.ts
    const headers: Record<string, string> = {}
    if (user) {
      headers['X-User-Id'] = user.id.toString()
      headers['X-User-Email'] = user.email
      headers['X-User-Type'] = user.userType
      if (user.tenantId) headers['X-Tenant-Id'] = user.tenantId.toString()
    }

    const response = await apiClient.post<TenantResponse>(this.BASE_PATH, request, { headers })
    return response.data
  }

  /**
   * Update tenant information
   */
  static async updateTenant(id: number, request: Partial<TenantCreateRequest>): Promise<TenantResponse> {
    const user = useAuthStore.getState().user
    const headers: Record<string, string> = {}
    if (user) {
      headers['X-User-Id'] = user.id.toString()
    }
    const response = await apiClient.put<TenantResponse>(`${this.BASE_PATH}/${id}`, request, { headers })
    return response.data
  }

  /**
   * Update tenant status
   */
  static async updateTenantStatus(id: number, status: string): Promise<TenantResponse> {
    const request: TenantStatusUpdateRequest = {
      status: status as 'active' | 'suspended' | 'inactive' | 'provisioning'
    }
    const response = await apiClient.patch<TenantResponse>(`${this.BASE_PATH}/${id}/status`, request)
    return response.data
  }


  /**
   * Delete a tenant
   */
  static async deleteTenant(id: number, confirmDelete = true): Promise<void> {
    const user = useAuthStore.getState().user

    const searchParams = new URLSearchParams()
    searchParams.append('confirmDelete', String(confirmDelete))
    const url = `${this.BASE_PATH}/${id}?${searchParams.toString()}`

    const headers: Record<string, string> = {}
    if (user) {
      headers['X-User-Id'] = user.id.toString()
    }

    await apiClient.delete(url, { headers })
  }

  /**
   * Get tenant statistics and metrics
   */
  static async getTenantStats(id: number): Promise<{
    userCount: number
    leadCount: number
    campaignCount: number
    storageUsed: number
    lastActivity: string
  }> {
    const res = await apiClient.get<{
      userCount: number
      leadCount: number
      campaignCount: number
      storageUsed: number
      lastActivity: string
    }>(`${this.BASE_PATH}/${id}/stats`);

    return res.data;
  }


  /**
   * Create a new user for a tenant
   */
  static async createTenantUser(
    tenantId: number,
    request: TenantUserCreateRequest
  ): Promise<{
    id: number
    email: string
    firstName: string
    lastName: string
    role: string
    tenantId: number
    createdAt: string
  }> {
    const res = await apiClient.post<{
      id: number
      email: string
      firstName: string
      lastName: string
      role: string
      tenantId: number
      createdAt: string
    }>(`${this.BASE_PATH}/${tenantId}/users`, request)
    return res.data
  }

  /**
   * Get all users for a tenant
   */
  static async getTenantUsers(
    tenantId: number
  ): Promise<{
    id: number
    email: string
    firstName: string
    lastName: string
    role: string
    status: string
    lastLoginAt?: string
    createdAt: string
  }[]> {
    const res = await apiClient.get<{
      id: number
      email: string
      firstName: string
      lastName: string
      role: string
      status: string
      lastLoginAt?: string
      createdAt: string
    }[]>(`${this.BASE_PATH}/${tenantId}/users`)
    return res.data
  }

  /**
   * Validate tenant subdomain availability
   */
  static async validateSubdomain(subdomain: string): Promise<{ available: boolean }> {
    const res = await apiClient.get<{ available: boolean }>(
      `${this.BASE_PATH}/validate-subdomain?subdomain=${encodeURIComponent(subdomain)}`
    )
    return res.data
  }

  /**
   * Validate tenant key availability  
   */
  static async validateTenantKey(tenantKey: string): Promise<{ available: boolean }> {
    const res = await apiClient.get<{ available: boolean }>(
      `${this.BASE_PATH}/validate-tenant-key?tenantKey=${encodeURIComponent(tenantKey)}`
    )
    return res.data
  }

  /**
   * Provision tenant infrastructure
   */
  static async provisionTenant(tenantId: number): Promise<{
    success: boolean
    message: string
    provisioningDetails: {
      schemaCreated: boolean
      initialDataLoaded: boolean
      configurationApplied: boolean
      templateApplied?: boolean
    }
  }> {
    const res = await apiClient.post<{
      success: boolean
      message: string
      provisioningDetails: {
        schemaCreated: boolean
        initialDataLoaded: boolean
        configurationApplied: boolean
        templateApplied?: boolean
      }
    }>(`${this.BASE_PATH}/${tenantId}/provision`)
    return res.data
  }

  /**
   * Get tenant provisioning status
   */
  static async getProvisioningStatus(tenantId: number): Promise<{
    tenantId: number
    tenantKey: string
    status: string
    provisioningStatus: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED'
    currentStep: string
    progress: number
    completedSteps: string[]
    retryCount: number
    lastError: string | null
    canActivate: boolean
    createdAt: string
    updatedAt: string
  }> {
    const res = await apiClient.get<{
      tenantId: number
      tenantKey: string
      status: string
      provisioningStatus: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED'
      currentStep: string
      progress: number
      completedSteps: string[]
      retryCount: number
      lastError: string | null
      canActivate: boolean
      createdAt: string
      updatedAt: string
    }>(`${this.BASE_PATH}/provision/${tenantId}/status`)

    return res.data
  }


  /**
   * Assign template to tenant
   */
  static async assignTemplate(tenantId: number, templateId: number): Promise<{
    success: boolean
    message: string
    appliedTemplate: {
      templateId: number
      templateName: string
      fieldsApplied: number
      configurationApplied: boolean
    }
  }> {
    const res = await apiClient.post<{
      success: boolean
      message: string
      appliedTemplate: {
        templateId: number
        templateName: string
        fieldsApplied: number
        configurationApplied: boolean
      }
    }>(`${this.BASE_PATH}/${tenantId}/template/${templateId}`)
    return res.data
  }

  /**
   * Remove template from tenant
   */
  static async removeTemplate(tenantId: number): Promise<{
    success: boolean
    message: string
  }> {
    const res = await apiClient.delete<{ success: boolean; message: string }>(
      `${this.BASE_PATH}/${tenantId}/template`
    )
    return res.data
  }

  /**
   * Get tenant configuration
   */
  static async getTenantConfiguration(tenantId: number): Promise<{
    general: Record<string, any>
    features: string[]
    limits: Record<string, number>
    integrations: Record<string, any>
    branding: Record<string, any>
  }> {
    const res = await apiClient.get<{
      general: Record<string, any>
      features: string[]
      limits: Record<string, number>
      integrations: Record<string, any>
      branding: Record<string, any>
    }>(`${this.BASE_PATH}/${tenantId}/configuration`)
    return res.data
  }

  /**
   * Update tenant configuration
   */
  static async updateTenantConfiguration(
    tenantId: number,
    configuration: Record<string, any>
  ): Promise<{ success: boolean; message: string }> {
    const res = await apiClient.put<{ success: boolean; message: string }>(
      `${this.BASE_PATH}/${tenantId}/configuration`,
      configuration
    )
    return res.data
  }

  /**
   * Get subscription plans
   */
  static async getSubscriptionPlans(): Promise<string[]> {
    const res = await apiClient.get<string[]>('/api/common/subscription-plan')
    return res.data // directly the array
  }

  /**
   * Get all templates for dropdown
   */
  static async getTemplatesForDropdown(tenantId?: number): Promise<{ id: number; name: string }[]> {
    const url = tenantId
      ? `${this.BASE_PATH}/templates/dropdown/${tenantId}`
      : `${this.BASE_PATH}/templates/dropdown`;
    const response = await apiClient.get<{ id: number; name: string }[]>(url);
    return response.data;
  }

  /**
   * Start tenant provisioning
   */
  static async startProvisioning(tenantId: number): Promise<{
    status: string
    message: string
  }> {
    const user = useAuthStore.getState().user
    const headers: Record<string, string> = {}
    if (user) {
      headers['X-User-Id'] = user.id.toString()
    }

    const res = await apiClient.post<{
      status: string
      message: string
    }>(`${this.BASE_PATH}/provision/start/${tenantId}`, {}, { headers })
    return res.data
  }

  /**
   * Get static fields for template
   */
  static async getStaticFields(): Promise<any[]> {
    const response = await apiClient.get<any>('/api/platform/templates/static-fields');
    /**
     * Data Unpacking:
     * Handles direct array, standard API wrapper, or nested domain data.
     */
    const unwrapped = response.data?.data || response.data || response || [];
    if (Array.isArray(unwrapped)) return unwrapped;
    return unwrapped.data || [];
  }
}

export default TenantService