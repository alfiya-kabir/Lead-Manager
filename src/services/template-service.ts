/**
 * Template Management Service
 * Handles all template-related API calls for platform admin operations
 */

import { apiClient, API_CONFIG, handleApiError } from '@/lib/api-client'
import type { PaginatedResponse } from '@/types'
import type {
  TemplateCreateRequest,
  TemplateUpdateRequest,
  TemplateResponse,
  TemplateSearchRequest,
  TemplateDeployRequest,
  TemplatePreviewResponse,
  TemplateUsageResponse,
  ActiveTemplate,
  TemplateHeader
} from '@/types/template-types.js'
import type { ApiError } from '@/lib/api-client'

class TemplateServiceClass {
  /**
   * Get all templates with optional pagination and filtering
   * @param searchParams Search and filter parameters
   * @returns Paginated list of templates
   */
  async getTemplates(searchParams?: TemplateSearchRequest): Promise<PaginatedResponse<TemplateResponse>> {
    try {
      const params = new URLSearchParams()

      if (searchParams?.search) params.append('search', searchParams.search)
      if (searchParams?.industry) params.append('industry', searchParams.industry)
      if (searchParams?.category) params.append('category', searchParams.category)
      if (searchParams?.status) params.append('status', searchParams.status)
      if (searchParams?.page) params.append('page', searchParams.page.toString())
      if (searchParams?.size) params.append('size', searchParams.size.toString())
      if (searchParams?.sortDir) params.append('sortDir', searchParams.sortDir)
      if (searchParams?.tags?.length) {
        searchParams.tags.forEach(tag => params.append('tags', tag))
      }

      const queryString = params.toString()
      const endpoint = queryString ? `${API_CONFIG.ENDPOINTS.TEMPLATES.BASE}?${queryString}` : API_CONFIG.ENDPOINTS.TEMPLATES.BASE

      const response = await apiClient.get<PaginatedResponse<TemplateResponse>>(endpoint)
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Get template by ID
   * @param id Template ID
   * @returns Template details
   */
  async getTemplateById(id: number): Promise<TemplateResponse> {
    try {
      const response = await apiClient.get<any>(
        API_CONFIG.ENDPOINTS.TEMPLATES.BY_ID(id)
      )
      /**
       * Data Unpacking:
       * Peels back layers (response.data.data) and checks for nested 'template' property.
       */
      const unwrapped = response.data?.data || response.data || response;
      return unwrapped.template || unwrapped;
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Create a new template
   * @param templateData Template creation data
   * @returns Created template
   */
  async createTemplate(templateData: TemplateCreateRequest): Promise<TemplateResponse> {
    try {
      const response = await apiClient.post<TemplateResponse>(
        API_CONFIG.ENDPOINTS.TEMPLATES.BASE,
        templateData
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Update an existing template
   * @param templateData Template update data
   * @returns Updated template
   */
  async updateTemplate(id: number, data: Omit<TemplateUpdateRequest, 'id'>): Promise<TemplateResponse> {
    try {
      const response = await apiClient.put<TemplateResponse>(
        `/api/platform/templates/${id}`,
        data
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Delete a template
   * @param id Template ID
   */
  async deleteTemplate(id: number): Promise<void> {
    try {
      await apiClient.delete(`/api/platform/templates/${id}`)
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Deploy template to tenants
   * @param deployRequest Template deployment request
   * @returns Deployment result
   */
  async deployTemplate(deployRequest: TemplateDeployRequest): Promise<{ message: string; deployedTenants: number[] }> {
    try {
      const response = await apiClient.post<{ message: string; deployedTenants: number[] }>(
        API_CONFIG.ENDPOINTS.TEMPLATES.DEPLOY(deployRequest.templateId),
        deployRequest
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Preview template before deployment
   * @param id Template ID
   * @returns Template preview data
   */
  async previewTemplate(id: number): Promise<TemplatePreviewResponse> {
    try {
      const response = await apiClient.get<TemplatePreviewResponse>(
        API_CONFIG.ENDPOINTS.TEMPLATES.PREVIEW(id)
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Preview lead form with dynamic fields and workflow
   * Used in template creation/editing to show how the form will look
   * @param payload Dynamic fields and workflow transitions
   * @returns Lead form preview data
   */
  async previewLeadForm(payload: {
    dynamicFields: Array<{ fieldId: number; sortOrder: number }>;
    workflowTransitions: Array<{ from: string; to: string }>;
  }): Promise<any> {
    try {
      const response = await apiClient.post<any>(
        '/api/v1/tenants/leads/lead-form/preview',
        payload
      )
      // Handle both response.data and direct response formats
      return (response as any).data ?? response
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Get template usage statistics
   * @param id Template ID
   * @returns Template usage statistics
   */
  async getTemplateUsage(id: number): Promise<TemplateUsageResponse> {
    try {
      const response = await apiClient.get<TemplateUsageResponse>(
        API_CONFIG.ENDPOINTS.TEMPLATES.USAGE(id)
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Search templates with advanced filtering
   * @param searchRequest Search request parameters
   * @returns Paginated search results
   */
  async searchTemplates(searchRequest: TemplateSearchRequest): Promise<PaginatedResponse<TemplateResponse>> {
    try {
      const response = await apiClient.post<PaginatedResponse<TemplateResponse>>(
        API_CONFIG.ENDPOINTS.TEMPLATES.SEARCH,
        searchRequest
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Validate template structure and configuration
   * @param templateData Template data to validate
   * @returns Validation results
   */
  async validateTemplate(templateData: TemplateCreateRequest): Promise<{
    isValid: boolean
    errors: string[]
    warnings: string[]
  }> {
    try {
      const response = await apiClient.post<{
        isValid: boolean
        errors: string[]
        warnings: string[]
      }>(
        API_CONFIG.ENDPOINTS.TEMPLATES.VALIDATE,
        templateData
      )
      return response.data
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Get available field types for template designer
   * @returns List of supported field types
   */
  async getAvailableFieldTypes(): Promise<Array<{
    type: string
    label: string
    description: string
    category: string
    supportsValidation: boolean
    supportsOptions: boolean
    supportsReferenceData: boolean
  }>> {
    try {
      // This would typically come from an API endpoint
      // For now, returning static data based on backend field types
      return [
        {
          type: 'TEXT',
          label: 'Text Input',
          description: 'Single line text input',
          category: 'basic',
          supportsValidation: true,
          supportsOptions: false,
          supportsReferenceData: false
        },
        {
          type: 'TEXTAREA',
          label: 'Text Area',
          description: 'Multi-line text input',
          category: 'basic',
          supportsValidation: true,
          supportsOptions: false,
          supportsReferenceData: false
        },
        {
          type: 'EMAIL',
          label: 'Email',
          description: 'Email address input with validation',
          category: 'contact',
          supportsValidation: true,
          supportsOptions: false,
          supportsReferenceData: false
        },
        {
          type: 'PHONE',
          label: 'Phone Number',
          description: 'Phone number input with formatting',
          category: 'contact',
          supportsValidation: true,
          supportsOptions: false,
          supportsReferenceData: false
        },
        {
          type: 'NUMBER',
          label: 'Number',
          description: 'Numeric input field',
          category: 'basic',
          supportsValidation: true,
          supportsOptions: false,
          supportsReferenceData: false
        },
        {
          type: 'DATE',
          label: 'Date',
          description: 'Date picker input',
          category: 'datetime',
          supportsValidation: true,
          supportsOptions: false,
          supportsReferenceData: false
        },
        {
          type: 'DATETIME',
          label: 'Date & Time',
          description: 'Date and time picker input',
          category: 'datetime',
          supportsValidation: true,
          supportsOptions: false,
          supportsReferenceData: false
        },
        {
          type: 'DROPDOWN',
          label: 'Dropdown',
          description: 'Single selection dropdown',
          category: 'selection',
          supportsValidation: true,
          supportsOptions: true,
          supportsReferenceData: true
        },
        {
          type: 'MULTISELECT',
          label: 'Multi-Select',
          description: 'Multiple selection dropdown',
          category: 'selection',
          supportsValidation: true,
          supportsOptions: true,
          supportsReferenceData: true
        },
        {
          type: 'RADIO',
          label: 'Radio Buttons',
          description: 'Single choice radio buttons',
          category: 'selection',
          supportsValidation: true,
          supportsOptions: true,
          supportsReferenceData: true
        },
        {
          type: 'CHECKBOX',
          label: 'Checkbox',
          description: 'Boolean checkbox input',
          category: 'selection',
          supportsValidation: false,
          supportsOptions: false,
          supportsReferenceData: false
        },
        {
          type: 'CHECKBOX_GROUP',
          label: 'Checkbox Group',
          description: 'Multiple choice checkboxes',
          category: 'selection',
          supportsValidation: true,
          supportsOptions: true,
          supportsReferenceData: true
        },
        {
          type: 'URL',
          label: 'URL',
          description: 'Website URL input with validation',
          category: 'advanced',
          supportsValidation: true,
          supportsOptions: false,
          supportsReferenceData: false
        },
        {
          type: 'CURRENCY',
          label: 'Currency',
          description: 'Currency amount input',
          category: 'advanced',
          supportsValidation: true,
          supportsOptions: false,
          supportsReferenceData: false
        },
        {
          type: 'PERCENTAGE',
          label: 'Percentage',
          description: 'Percentage value input',
          category: 'advanced',
          supportsValidation: true,
          supportsOptions: false,
          supportsReferenceData: false
        },
        {
          type: 'FILE',
          label: 'File Upload',
          description: 'File upload input',
          category: 'advanced',
          supportsValidation: true,
          supportsOptions: false,
          supportsReferenceData: false
        },
        {
          type: 'IMAGE',
          label: 'Image Upload',
          description: 'Image file upload with preview',
          category: 'advanced',
          supportsValidation: true,
          supportsOptions: false,
          supportsReferenceData: false
        },
        {
          type: 'RATING',
          label: 'Rating',
          description: 'Star rating input',
          category: 'advanced',
          supportsValidation: true,
          supportsOptions: true,
          supportsReferenceData: false
        },
        {
          type: 'SLIDER',
          label: 'Slider',
          description: 'Range slider input',
          category: 'advanced',
          supportsValidation: true,
          supportsOptions: false,
          supportsReferenceData: false
        },
        {
          type: 'LOCATION',
          label: 'Location',
          description: 'Geographic location picker',
          category: 'advanced',
          supportsValidation: true,
          supportsOptions: false,
          supportsReferenceData: false
        }
      ]
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Get industry categories for template classification
   * @returns List of industry categories
   */
  async getIndustryCategories(): Promise<string[]> {
    try {
      const response = await apiClient.get<string[]>('/api/platform/templates/industries');
      return response.data || [];
    } catch (error) {
      return [];
    }
  }

  /**
   * Get active templates for dropdown
   * @returns List of active templates
   */
  async getActiveTemplates(tenantId?: number): Promise<ActiveTemplate[]> {
    try {
      const response = await apiClient.get<any>(`/api/platform-admin/tenants/templates/dropdown?tenantId=${tenantId}`);
      return response.data?.data || response.data || [];
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }

  /**
   * Get template headers for table configuration
   * @param templateId Template ID
   * @returns List of template headers
   */
  async getTemplateHeaders(templateId: number): Promise<TemplateHeader[]> {
    try {
      const response = await apiClient.get<any>(`/api/platform/templates/${templateId}/headers`);
      return response.data?.data || response.data || [];
    } catch (error) {
      throw new Error(handleApiError(error as ApiError))
    }
  }
}

const TemplateServiceInstance = new TemplateServiceClass();
export { TemplateServiceInstance as TemplateService };

export default TemplateServiceInstance;
