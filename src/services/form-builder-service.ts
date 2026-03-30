import { apiClient } from '@/lib/api-client';
import type { ApiError } from '@/lib/api-client';
import type { FieldCategory, FieldProperty, FormListItem, FormCardData, FormListResponse, FormSearchRequest, FormDetailsData, RestApiConfig, GetFileUrlResponse } from '@/types/form-builder';

const BASE_FORM_URL = '/api/v1/form';

export const FORM_BUILDER_ENDPOINTS = {
  LIST: `${BASE_FORM_URL}/list`,
  FIELD_CONFIGS: `${BASE_FORM_URL}/field-config/all`,
  FIELD_PROPERTIES: (id: string | number) => `${BASE_FORM_URL}/property/${id}`,
  GENERATE_FORM: `${BASE_FORM_URL}/generate`,
  GET_FIELDS_BY_ID: (id: string | number) => `${BASE_FORM_URL}/${id}/fields-property`,
  UPDATE: (id: string | number) => `${BASE_FORM_URL}/update/${id}`,
  REST_API: (id: undefined | number) => `${BASE_FORM_URL}/embed/rest-api/${id}`,
  FILE_UPLOAD: (draft: boolean) => `${BASE_FORM_URL}/fileUpload/${draft}`,
  GET_FILE_UPLOAD_URL: `${BASE_FORM_URL}/get-files`,
  FORM_CONVERT: `${BASE_FORM_URL}/form-convert`
} as const;

export class FormBuilderService {

  // This allows the schema fetched by the PropertiesPanel to be reused by the main FormBuilder component for payload generation.
  private static propertySchemaCache: Record<string | number, FieldProperty[]> = {};

  static setCachedProperties(id: string | number, properties: FieldProperty[]) {
    this.propertySchemaCache[id] = properties;
  }

  static getCachedProperties(id: string | number): FieldProperty[] | undefined {
    return this.propertySchemaCache[id];
  }

  /**
   * Update an existing form
   */
  static async updateForm(id: string | number, payload: any): Promise<any> {
    try {
      const response = await apiClient.put<any>(
        FORM_BUILDER_ENDPOINTS.UPDATE(id),
        payload
      );
      return response.data;
    } catch (error) {
      throw error as ApiError;
    }
  }

  /**
   * Get all forms from the form builder
   */
  static async getFormList(searchParams?: FormSearchRequest): Promise<FormListResponse> {
    try {
      const params = new URLSearchParams();

      if (searchParams?.page !== undefined) params.append('page', searchParams.page.toString());
      if (searchParams?.size !== undefined) params.append('size', searchParams.size.toString());
      if (searchParams?.search) params.append('search', searchParams.search);
      if (searchParams?.status && searchParams.status !== 'all') params.append('status', searchParams.status);
      if (searchParams?.sortDir) params.append('sortDir', searchParams.sortDir.toUpperCase());

      const queryString = params.toString();
      const endpoint = queryString ? `${FORM_BUILDER_ENDPOINTS.LIST}?${queryString}` : FORM_BUILDER_ENDPOINTS.LIST;

      const response = await apiClient.get<FormListResponse>(endpoint);
      return response.data || {} as FormListResponse;
    } catch (error) {
      throw error as ApiError;
    }
  }

  /**
   * Get all field configurations grouped by category
   */
  static async getFieldConfigs(): Promise<FieldCategory[]> {
    try {
      const response = await apiClient.get<FieldCategory[]>(
        FORM_BUILDER_ENDPOINTS.FIELD_CONFIGS
      );
      return response.data || [];
    } catch (error) {
      throw error as ApiError;
    }
  }

  /**
   * Get properties for a specific field by ID
   */
  static async getFieldProperties(fieldId: string | number): Promise<FieldProperty[]> {
    try {
      const response = await apiClient.get<FieldProperty[]>(
        FORM_BUILDER_ENDPOINTS.FIELD_PROPERTIES(fieldId)
      );
      return response.data || [];
    } catch (error) {
      throw error as ApiError;
    }
  }

  /**
   * Publish/Generate a form with the provided payload
   */
  static async publishForm(payload: any): Promise<any> {
    try {
      const response = await apiClient.post<any>(
        FORM_BUILDER_ENDPOINTS.GENERATE_FORM,
        payload
      );
      return response.data;
    } catch (error) {
      throw error as ApiError;
    }
  }

  /**
   * Get form data by ID
   */
  static async getFormById(id: string | number): Promise<FormDetailsData> {
    try {
      const response = await apiClient.get<FormDetailsData>(
        FORM_BUILDER_ENDPOINTS.GET_FIELDS_BY_ID(id)
      );
      return response.data;
    } catch (error) {
      throw error as ApiError;
    }
  }

  /**
   * Get REST API configuration for a form
   */
  static async getRestApiConfig(formId: undefined | number): Promise<RestApiConfig> {
    try {
      const response = await apiClient.get<RestApiConfig>(
        FORM_BUILDER_ENDPOINTS.REST_API(formId)
      );
      return response.data;
    } catch (error) {
      throw error as ApiError;
    }
  }

  /**
   * Upload generated HTML and JS files for a form
   */
  static async uploadFormFiles(
    formId: string | number,
    files: { htmlContent: string; jsContent: string },
    draft: boolean  // true for draft, false for publish
  ): Promise<any> {
    try {
      const formData = new FormData();
      
      // Create Blobs from strings
      const htmlBlob = new Blob([files.htmlContent], { type: 'text/html' });
      const jsBlob = new Blob([files.jsContent], { type: 'application/javascript' });

      formData.append('htmlFile', htmlBlob, `form_${formId}.html`);
      formData.append('jsFile', jsBlob, `form_${formId}.js`);
      formData.append('formId', formId.toString());

      const response = await apiClient.post<any>(
        FORM_BUILDER_ENDPOINTS.FILE_UPLOAD(draft),
        formData
      );
      return response.data;
    } catch (error) {
      throw error as ApiError;
    }
  }

  /**
   * Get generated form files (HTML, JS, CSS)
   */
  static async getFormFiles(payload: { formUuid: string; type: string; status: boolean }): Promise<any> {
    try {
      const response = await apiClient.post<GetFileUrlResponse>(
        FORM_BUILDER_ENDPOINTS.GET_FILE_UPLOAD_URL,
        payload
      );
      return response;
    } catch (error) {
      throw error as ApiError;
    }
  }
  /**
   * Delete a form by ID
   */
  static async deleteForm(formId: string | number): Promise<any> {
    try {
      const response = await apiClient.delete<any>(
        `${BASE_FORM_URL}/delete/${formId}`
      );
      return response.data;
    } catch (error) {
      throw error as ApiError;
    }
  }

  /**
   * Update form status (Publish/Unpublish)
   */
  static async updateFormStatus(payload: { formUuid: string; type: string }): Promise<any> {
    try {
      const response = await apiClient.post<any>(
        FORM_BUILDER_ENDPOINTS.FORM_CONVERT,
        payload
      );
      return response.data;
    } catch (error) {
      throw error as ApiError;
    }
  }
}

export default FormBuilderService;
