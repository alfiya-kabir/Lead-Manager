/**
 * Lead Capture Form Template Service
 * Integration with platform admin service for lead capture form management
 */

import { apiClient, handleApiError, type ApiError } from '@/lib/api-client'
import type { PaginatedResponse } from '@/types'
import type {
  LeadCaptureFormTemplate,
  LeadCaptureFormCreateRequest,
  LeadCaptureFormUpdateRequest,
  LeadCaptureFormPreview,
  LeadCaptureFormAnalytics,
  LeadCaptureFormDeployment,
  LeadCaptureField
} from '@/types/lead-capture-types'

// Service for managing Lead Capture Form Templates
export class LeadCaptureFormService {
  private static readonly BASE_PATH = '/api/platform/lead-capture-forms'

  /**
   * Create a new Lead Capture Form Template
   */
  static async createLeadCaptureForm(
    request: LeadCaptureFormCreateRequest
  ): Promise<LeadCaptureFormTemplate> {
    try {
      const response = await apiClient.post<LeadCaptureFormTemplate>(
        this.BASE_PATH,
        request
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Get all Lead Capture Form Templates with pagination and filtering
   */
  static async getLeadCaptureForms(params: {
    page?: number
    size?: number
    industry?: string
    status?: string
    search?: string
  } = {}): Promise<PaginatedResponse<LeadCaptureFormTemplate>> {
    try {
      const queryParams = new URLSearchParams()
      
      if (params.page !== undefined) queryParams.append('page', params.page.toString())
      if (params.size !== undefined) queryParams.append('size', params.size.toString())
      if (params.industry) queryParams.append('industry', params.industry)
      if (params.status) queryParams.append('status', params.status)
      if (params.search) queryParams.append('search', params.search)

      const endpoint = queryParams.toString() ? `${this.BASE_PATH}?${queryParams.toString()}` : this.BASE_PATH
      const response = await apiClient.get<PaginatedResponse<LeadCaptureFormTemplate>>(endpoint)
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Get Lead Capture Form Template by ID
   */
  static async getLeadCaptureFormById(templateId: number): Promise<LeadCaptureFormTemplate> {
    try {
      const response = await apiClient.get<LeadCaptureFormTemplate>(
        `${this.BASE_PATH}/${templateId}`
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Update Lead Capture Form Template
   */
  static async updateLeadCaptureForm(
    templateId: number,
    request: LeadCaptureFormUpdateRequest
  ): Promise<LeadCaptureFormTemplate> {
    try {
      const response = await apiClient.put<LeadCaptureFormTemplate>(
        `${this.BASE_PATH}/${templateId}`,
        request
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Publish a Lead Capture Form Template
   */
  static async publishLeadCaptureForm(templateId: number): Promise<LeadCaptureFormTemplate> {
    try {
      const response = await apiClient.post<LeadCaptureFormTemplate>(
        `${this.BASE_PATH}/${templateId}/publish`,
        {}
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Duplicate Lead Capture Form Template
   */
  static async duplicateLeadCaptureForm(
    templateId: number,
    newName: string
  ): Promise<LeadCaptureFormTemplate> {
    try {
      const response = await apiClient.post<LeadCaptureFormTemplate>(
        `${this.BASE_PATH}/${templateId}/duplicate`,
        { name: newName }
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Delete Lead Capture Form Template
   */
  static async deleteLeadCaptureForm(templateId: number): Promise<void> {
    try {
      await apiClient.delete(`${this.BASE_PATH}/${templateId}`)
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Generate preview of Lead Capture Form Template
   */
  static async generatePreview(templateId: number): Promise<LeadCaptureFormPreview> {
    try {
      const response = await apiClient.get<LeadCaptureFormPreview>(
        `${this.BASE_PATH}/${templateId}/preview`
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Generate embed code for Lead Capture Form Template
   */
  static async generateEmbedCode(templateId: number): Promise<string> {
    try {
      const response = await apiClient.post<string>(
        `${this.BASE_PATH}/${templateId}/embed-code`,
        {}
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Deploy Lead Capture Form Template to tenants
   */
  static async deployToTenants(
    templateId: number,
    tenantIds: number[]
  ): Promise<LeadCaptureFormDeployment> {
    try {
      const response = await apiClient.post<LeadCaptureFormDeployment>(
        `${this.BASE_PATH}/${templateId}/deploy`,
        { tenantIds }
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Get analytics data for Lead Capture Form Template
   */
  static async getLeadCaptureFormAnalytics(
    templateId: number,
    dateRange?: { start: string; end: string }
  ): Promise<LeadCaptureFormAnalytics> {
    try {
      const queryParams = new URLSearchParams()
      if (dateRange) {
        queryParams.append('startDate', dateRange.start)
        queryParams.append('endDate', dateRange.end)
      }

      const endpoint = queryParams.toString() 
        ? `${this.BASE_PATH}/${templateId}/analytics?${queryParams.toString()}`
        : `${this.BASE_PATH}/${templateId}/analytics`

      const response = await apiClient.get<LeadCaptureFormAnalytics>(endpoint)
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Get available field types with industry optimization
   */
  static async getAvailableFieldTypes(industry?: string): Promise<Array<{
    type: string
    category: string
    label: string
    description: string
    defaultProperties: Partial<LeadCaptureField>
    supported_validations: string[]
    industry_optimized: boolean
  }>> {
    try {
      const queryParams = new URLSearchParams()
      if (industry) queryParams.append('industry', industry)

      const endpoint = queryParams.toString()
        ? `${this.BASE_PATH}/field-types?${queryParams.toString()}`
        : `${this.BASE_PATH}/field-types`

      const response = await apiClient.get<Array<{
        type: string
        category: string
        label: string
        description: string
        defaultProperties: Partial<LeadCaptureField>
        supported_validations: string[]
        industry_optimized: boolean
      }>>(endpoint)
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Validate Lead Capture Form data on the client side
   */
  static async validateLeadCaptureForm(
    formData: LeadCaptureFormCreateRequest
  ): Promise<{ isValid: boolean; errors: string[] }> {
    const errors: string[] = []

    if (!formData.name || formData.name.trim() === '') {
      errors.push('Form name is required.')
    }

    if (!formData.fields || formData.fields.length === 0) {
      errors.push('Form must have at least one field.')
    } else {
      formData.fields.forEach((field, index) => {
        if (!field.label || globalThis.String.prototype.trim.call(field.label) === '') {
          errors.push(`Field #${index + 1} is missing a label.`)
        }
        if (!field.type) {
          errors.push(`Field '${field.label || `#${index + 1}`}' is missing a type.`)
        }
      })
    }
    
    if (!formData.industry || formData.industry.trim() === '') {
        errors.push('Industry is required.')
    }

    return {
      isValid: errors.length === 0,
      errors,
    }
  }

  /**
   * Validate Lead Capture Form Template before deployment
   */
  static async validateTemplate(template: Partial<LeadCaptureFormTemplate>): Promise<{
    isValid: boolean
    errors: Array<{ field: string; message: string }>
    warnings: Array<{ field: string; message: string }>
  }> {
    try {
      const response = await apiClient.post<{
        isValid: boolean
        errors: Array<{ field: string; message: string }>
        warnings: Array<{ field: string; message: string }>
      }>(`${this.BASE_PATH}/validate`, template)
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }
}

export default LeadCaptureFormService