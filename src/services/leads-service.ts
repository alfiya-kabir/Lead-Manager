/**
 * Lead Service
 * Handles all lead-related API calls with automatic fallback to dummy data
 */

import { apiClient, handleApiError } from '@/lib/api-client';
import type { ApiError, ApiResponse } from '@/lib/api-client';
import { useAuthStore } from '@/store';
import type { BulkUploadViewResponse } from '@/types/contact-types';
import type {
  SourceTypeOption,
  LeadFormViewResponse,
  LeadFilters,
  LeadsPaginationData,
  PipelinePaginationData,
  LeadStatusResponse,
  LeadStatus,
  LeadUser,
  LeadUsersResponse,
  LeadHistoryEntry,
  SubscriberPreferenceRequest,
  DownloadLeadsParams,
  DropdownOptionType,
  FollowUpUpdatePayload,
  FollowUpHistoryItem,
} from '@/types/lead-types';
import type { DynamicFormPayload, FormField } from '@/types/forms';

// Lead API endpoints - Updated to match backend ApiConstants
const LEAD_ENDPOINTS = {
  BASE: '/api/leads',
  BY_ID: (id: number) => `/api/v1/tenants/leads/detail/${id}`,
  SEARCH: '/api/leads/search',
  BULK_DELETE: '/api/leads/bulk-delete',
  BULK_UPDATE: '/api/leads/bulk-update',
  BULK_ASSIGN: '/api/leads/bulk-assign',
  BULK_STATUS_UPDATE: '/api/leads/bulk-status-update',
  LEAD_FORM_VIEW: '/api/v1/tenants/leads/lead-form/view',
  SOURCE_TYPES: '/api/v1/tenants/leads/lead-form/source-type',
  CREATE_LEAD_FORM: (tenantId: number, templateId: number) =>
    `/api/v1/tenants/leads/${tenantId}/${templateId}`,
  LIST: '/api/v1/tenants/leads/list',
  PIPELINE: '/api/v1/tenants/leads/pipeline',
  STATUS_LIST: '/api/v1/tenants/leads/status/list',
  USERS: '/api/users/leads/assign/get-all-users',
  ASSIGN_LEAD: (id: number) => `/api/v1/tenants/leads/assign/${id}`,
  DELETE_LEAD: (id: number) => `/api/v1/tenants/leads/${id}`,
  UPDATE_LEAD: (id: number) => `/api/v1/tenants/leads/update/${id}`,
  HISTORY: (id: number) => `/api/v1/tenants/leads/history/${id}`,
  PIPELINE_ASSIGN: (id: number) =>
    `/api/v1/tenants/leads/pipeline/assign/${id}`,
  TEMPLATE_DOWNLOAD: (tenantId: number, fileType: 'EXCEL' | 'CSV') =>
    `/api/v1/tenants/leads/template-download/${fileType}/${tenantId}`,
  UPLOAD_LEADS: (tenantId: number) =>
    `/api/v1/tenants/leads/upload-leads/${tenantId}`,
  BULK_UPLOAD_START: (fileType: string, tenantId: number) =>
    `/api/v1/tenants/leads/upload-leads/${fileType}/${tenantId}/false`,
  // BULK_UPLOAD_CONFIRM: (fileType: string, tenantId: number) =>
  //   `/api/v1/tenants/leads/upload-leads/${fileType}/${tenantId}/true`,
  BULK_UPLOAD_STATUS: (batchNumber: string) =>
    `/api/v1/tenants/leads/status/${batchNumber}`,
  BULK_UPLOAD_REPORT: (batchNumber: string) =>
    `/api/v1/tenants/leads/upload-leads/report/${batchNumber}`,
  BULK_UPLOAD_FINALIZE: (isSave: boolean) =>
    `/api/v1/tenants/leads/upload-leads/finalize/${isSave}`,
  BULK_UPLOAD_VIEW: (id: number) =>
    `/api/v1/tenants/leads/upload-leads/view/${id}`,
  SAVE_PREFERENCES: '/api/tenant/subscriber-preferences',
  UPDATE_PREFERENCES: (id: number) => `/api/tenant/subscriber-preferences/${id}`,
  LEADS_DOWNLOAD: '/api/v1/tenants/leads/list/download',
  SUBSCRIBER_SOURCE_TYPES: '/api/tenant/subscriber-preferences/lead/source-type',
  HIGHLIGHT: (leadId: number) => `/api/v1/tenants/leads/highlight?leadId=${leadId}`,
  ASSIGNED_USER: (id: number) => `/api/v1/tenants/leads/assigned-user/${id}`,

  // Follow-up related endpoints
  GET_FOLLOW_UP_VISIT_TYPES: '/api/v1/tenants/followup/visit-type',
  GET_FOLLOW_UP_CALL_RESULT_TYPES: '/api/v1/tenants/followup/call-result-type',
  GET_FOLLOW_UP_BY_LEAD_ID: (leadId: number) => `/api/v1/tenants/followup/lead/${leadId}`,
  GET_FOLLOW_UP_HISTORY_BY_LEAD_ID: (leadId: number) => `/api/v1/tenants/followup/lead/${leadId}/history`,
  // UPDATE_FOLLOW_UP: (id: number) => `/api/v1/tenants/followup/${id}`,
  UPDATE_FOLLOW_UP_LEAD: '/api/v1/tenants/followup/leads-followup/update',

  // Dynamic form Filte
  DYNAMIC_FILTER_FIELDS: '/api/v1/tenants/leads/lead-form/dynamic-filter-fields',
} as const;

export class LeadsService {
  /**
   * Get all leads with optional pagination and filtering
   * @param searchParams Search and filter parameters
   * @returns Paginated list of leads
   */
  static async getLeads(
    searchParams?: LeadFilters
  ): Promise<ApiResponse<LeadsPaginationData>> {
    try {
      const payload: any = { ...searchParams };

      // Clean up undefined/null values from payload before sending
      Object.keys(payload).forEach(key => {
        if (payload[key] === undefined || payload[key] === null) {
          delete payload[key];
        }
      });
      // if (payload.startDate) {
      //   payload.fromDate = payload.startDate;
      //   delete payload.startDate;
      // }
      // if (payload.endDate) {
      //   payload.toDate = payload.endDate;
      //   delete payload.endDate;
      // }

      const response = await apiClient.post<LeadsPaginationData>(LEAD_ENDPOINTS.LIST, payload);
      return response;

    } catch (error) {
      throw error as ApiError;
    }
  }

  /**
   * Get lead form view (dynamic field configuration for leads)
   * Returns full response from apiClient (not just response.data)
   */
  static async getLeadFormView(): Promise<ApiResponse<LeadFormViewResponse>> {
    try {
      const response = await apiClient.get<LeadFormViewResponse>(
        LEAD_ENDPOINTS.LEAD_FORM_VIEW
      );
      return response;
    } catch (error) {
      throw error as ApiError;
    }
  }

  /**
   * Get dynamic filter fields
   */
  static async getDynamicFilterFields(): Promise<ApiResponse<FormField[]>> {
    try {
      const response = await apiClient.get<FormField[]>(
        LEAD_ENDPOINTS.DYNAMIC_FILTER_FIELDS
      );
      return response;
    } catch (error) {
      throw error as ApiError;
    }
  }

  static async getLeadById(
    leadId: number
  ): Promise<ApiResponse<LeadFormViewResponse>> {
    try {
      const response = await apiClient.get<LeadFormViewResponse>(
        LEAD_ENDPOINTS.BY_ID(leadId)
      );
      return response;
    } catch (error) {
      throw error as ApiError;
    }
  }

  static async getSourceTypes(): Promise<SourceTypeOption[]> {
    try {
      const response = await apiClient.get<SourceTypeOption[]>(
        LEAD_ENDPOINTS.SOURCE_TYPES
      );
      return response.data || response;
    } catch (error) {
      throw error as ApiError;
    }
  }

  static async getSubscriberSourceTypes(
    tenantId: number
  ): Promise<SourceTypeOption[]> {
    try {
      const response = await apiClient.get<SourceTypeOption[]>(
        `${LEAD_ENDPOINTS.SUBSCRIBER_SOURCE_TYPES}?tenantId=${tenantId}`
      );
      return response.data;
    } catch (error) {
      throw error as ApiError;
    }
  }

  static async createLead(
    tenantId: number,
    templateId: number,
    leadData: any
  ): Promise<ApiResponse<any>> {
    try {
      const response = await apiClient.post<any>(
        LEAD_ENDPOINTS.CREATE_LEAD_FORM(tenantId, templateId),
        leadData
      );

      return response;
    } catch (error) {
      throw error as ApiError;
    }
  }

  static async getLeadStatusList(statusCategory?: string): Promise<LeadStatus[]> {
    try {
      const endpoint = statusCategory
        ? `${LEAD_ENDPOINTS.STATUS_LIST}?statusCategory=${statusCategory}`
        : LEAD_ENDPOINTS.STATUS_LIST;
      const response = await apiClient.get<LeadStatus[]>(endpoint);
      return response.data; // this is LeadStatus[]
    } catch (error) {
      throw error as ApiError;
    }
  }

  static async getLeadUsers(search?: string): Promise<LeadUser[]> {
    try {
      let url = LEAD_ENDPOINTS.USERS;
      if (search) {
        const params = new URLSearchParams();
        params.append('search', search);
        url += `?${params.toString()}`;
      }
      const response = await apiClient.get<{ content: LeadUser[] }>(url);
      return response.data.content;
    } catch (error) {
      throw error as ApiError;
    }
  }

  static async getAssignedUserAndStatus(leadId: number): Promise<ApiResponse<{
    user: { id: number, username: string },
    status: { code: string, displayName: string }
  }>> {
    try {
      const response = await apiClient.get<{
        user: { id: number, username: string },
        status: { code: string, displayName: string }
      }>(LEAD_ENDPOINTS.ASSIGNED_USER(leadId));
      return response;
    } catch (error) {
      throw error as ApiError;
    }
  }

  static async assignLead(
    leadId: number,
    payload: { status?: string; assignedTo?: number }
  ): Promise<ApiResponse<any>> {
    try {
      const response = await apiClient.post<any>(
        LEAD_ENDPOINTS.ASSIGN_LEAD(leadId),
        payload
      );
      return response;
    } catch (error) {
      throw error as ApiError;
    }
  }

  static async deleteLead(leadId: number): Promise<ApiResponse<any>> {
    try {
      const response = await apiClient.delete<any>(
        LEAD_ENDPOINTS.DELETE_LEAD(leadId)
      );
      return response;
    } catch (error) {
      throw error as ApiError;
    }
  }

  static async updateLead(
    leadId: number,
    leadData: DynamicFormPayload
  ): Promise<ApiResponse<any>> {
    try {
      const response = await apiClient.put<any>(
        LEAD_ENDPOINTS.UPDATE_LEAD(leadId),
        leadData
      );
      return response;
    } catch (error) {
      throw error as ApiError;
    }
  }

  static async getLeadHistory(
    leadId: number
  ): Promise<ApiResponse<LeadHistoryEntry[]>> {
    try {
      const response = await apiClient.get<LeadHistoryEntry[]>(
        LEAD_ENDPOINTS.HISTORY(leadId)
      );
      return response;
    } catch (error) {
      throw error as ApiError;
    }
  }

  static async getFollowUpVisitTypes(): Promise<ApiResponse<DropdownOptionType[]>> {
    try {
      const response = await apiClient.get<DropdownOptionType[]>(
        LEAD_ENDPOINTS.GET_FOLLOW_UP_VISIT_TYPES
      );
      return response;
    } catch (error) {
      throw error as ApiError;
    }
  }

  static async getFollowUpCallResultTypes(): Promise<ApiResponse<DropdownOptionType[]>> {
    try {
      const response = await apiClient.get<DropdownOptionType[]>(
        LEAD_ENDPOINTS.GET_FOLLOW_UP_CALL_RESULT_TYPES
      );
      return response;
    } catch (error) {
      throw error as ApiError;
    }
  }

  static async downloadTemplate(
    tenantId: number,
    fileType: 'EXCEL' | 'CSV'
  ): Promise<{
    success: boolean;
    message: string;
    downloadPath: string;
    fileName: string;
  }> {
    try {
      const response = await apiClient.get<{
        success: boolean;
        message: string;
        downloadPath: string;
        fileName: string;
      }>(LEAD_ENDPOINTS.TEMPLATE_DOWNLOAD(tenantId, fileType));
      return response.data;
    } catch (error) {
      throw error as ApiError;
    }
  }

  static async uploadLeads(
    tenantId: number,
    file: File
  ): Promise<{ success: boolean; message: string }> {
    try {
      // Validate file before upload
      const maxSize = 5 * 1024 * 1024; // 5MB
      const allowedTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
        'text/csv', // .csv
        'application/vnd.ms-excel', // .xls (optional)
      ];

      if (file.size > maxSize) {
        throw new Error('File size exceeds 5MB limit');
      }

      if (
        !allowedTypes.includes(file.type) &&
        !file.name.match(/\.(xlsx|csv)$/i)
      ) {
        throw new Error(
          'Invalid file type. Only .xlsx and .csv files are allowed'
        );
      }

      const formData = new FormData();
      formData.append('file', file, file.name)

      const response = await apiClient.post<{
        success: boolean;
        message: string;
      }>(LEAD_ENDPOINTS.UPLOAD_LEADS(tenantId), formData, {
        headers: {
          // Don't set Content-Type - let browser set it with boundary
          // The apiClient should handle this automatically
        },
      });

      return response.data;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw error as ApiError;
    }
  }


  static async startBulkUpload(file: File, tenantId: number) {
    const fileExtension = file.name.split('.').pop()?.toUpperCase();
    let fileType: 'EXCEL' | 'CSV' = 'EXCEL'; // default
    if (fileExtension === 'CSV') {
      fileType = 'CSV';
    } else if (fileExtension === 'XLSX') {
      fileType = 'EXCEL';
    }

    const formData = new FormData();
    formData.append('file', file, file.name);

    const url = LEAD_ENDPOINTS.BULK_UPLOAD_START(fileType, tenantId);
    const response = await apiClient.post(url, formData);
    return response;
  }

  static async getBulkUploadStatus(batchNumber: string) {
    const url = LEAD_ENDPOINTS.BULK_UPLOAD_STATUS(batchNumber);
    const response = await apiClient.get<any>(url);
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch bulk upload status');
    }
    return response.data;
  }

  static async getBulkUploadReport(
    batchNumber: string,
    pageNumber: number,
    pageSize: number,
    status?: 'accepted' | 'rejected',
  ) {
    const searchParams = new URLSearchParams({
      page: String(pageNumber),
      size: String(pageSize),
    });
    if (status) {
      searchParams.append('status', status);
    }
    const url = `${LEAD_ENDPOINTS.BULK_UPLOAD_REPORT(
      batchNumber
    )}?${searchParams.toString()}`;
    const response = await apiClient.get<any>(url);
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch bulk upload report');
    }
    return response.data;
  }

  static async confirmBulkUpload(batchNumber: string) {
    const url = `${LEAD_ENDPOINTS.BULK_UPLOAD_FINALIZE(
      true
    )}?batchNumber=${batchNumber}`;
    const response = await apiClient.post(url);
    return response;
  }

  static async cancelBulkUpload(batchNumber: string) {
    const url = `${LEAD_ENDPOINTS.BULK_UPLOAD_FINALIZE(
      false
    )}?batchNumber=${batchNumber}`;
    const response = await apiClient.post(url);
    return response.data;
  }

  static async getBulkUploadView(id: number): Promise<BulkUploadViewResponse> {
    const url = `${LEAD_ENDPOINTS.BULK_UPLOAD_VIEW(id)}`;
    const response = await apiClient.get<any>(url);
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch bulk upload view');
    }
    return response.data;
  }

  /**
   * Get pipeline leads for kanban board view
   * @param searchParams Pipeline filter parameters
   * @returns Paginated list of pipeline leads grouped by status
   */
  static async getPipelineLeads(
    searchParams?: LeadFilters
  ): Promise<ApiResponse<PipelinePaginationData>> {
    try {
      const params = new URLSearchParams();

      if (searchParams?.search) params.append('search', searchParams.search);
      if (searchParams?.status) params.append('status', searchParams.status);
      if (searchParams?.assignedTo)
        params.append('assignedTo', searchParams.assignedTo);
      if (searchParams?.page !== undefined)
        params.append('page', searchParams.page.toString());
      if (searchParams?.size !== undefined)
        params.append('size', searchParams.size.toString());
      if (searchParams?.sort) params.append('sort', searchParams.sort);
      if (searchParams?.order) params.append('order', searchParams.order);
      if (searchParams?.segregationStatus)
        params.append('segregationStatus', searchParams.segregationStatus);

      const queryString = params.toString();
      const endpoint = queryString
        ? `${LEAD_ENDPOINTS.PIPELINE}?${queryString}`
        : LEAD_ENDPOINTS.PIPELINE;

      const response = await apiClient.get<PipelinePaginationData>(endpoint);
      return response;
    } catch (error) {
      throw error as ApiError;
    }
  }

  static async updatePipelineStatus(
    leadId: number,
    payload: { status: string }
  ): Promise<ApiResponse<any>> {
    try {
      const response = await apiClient.post<any>(
        LEAD_ENDPOINTS.PIPELINE_ASSIGN(leadId),
        payload
      );
      return response;
    } catch (error) {
      throw error as ApiError;
    }
  }

  static async saveSubscriberPreferences(
    payload: SubscriberPreferenceRequest
  ): Promise<ApiResponse<any>> {
    const response = await apiClient.post<any>(
      LEAD_ENDPOINTS.SAVE_PREFERENCES,
      payload
    );
    return response;
  }

  static async updateSubscriberPreferences(
    id: number,
    payload: SubscriberPreferenceRequest
  ): Promise<ApiResponse<any>> {
    const response = await apiClient.put<any>(
      LEAD_ENDPOINTS.UPDATE_PREFERENCES(id),
      payload
    );
    return response;
  }
  /**
   * Download leads data based on filters
   * @param params Download parameters (sort, order, search, etc.)
   * @returns Download response with fileName and downloadPath
   */
  static async downloadLeads(params: DownloadLeadsParams): Promise<{
    success: boolean;
    message: string;
    data: {
      fileName: string;
      downloadPath: string;
    };
  }> {
    try {
      const payload: any = { ...params };

      // Clean up undefined/null values from payload before sending
      Object.keys(payload).forEach(key => {
        if (payload[key] === undefined || payload[key] === null) {
          delete payload[key];
        }
      });

      const response = await apiClient.post<{
        success: boolean;
        message: string;
        data: {
          fileName: string;
          downloadPath: string;
        };
      }>(LEAD_ENDPOINTS.LEADS_DOWNLOAD, payload);

      return response.data;
    } catch (error) {
      throw error as ApiError;
    }
  }

  /**
   * Highlight a lead
   * @param leadId ID of the lead to highlight
   */
  static async highlightLead(leadId: number): Promise<ApiResponse<any>> {
    try {
      const response = await apiClient.post<any>(
        LEAD_ENDPOINTS.HIGHLIGHT(leadId)
      );
      return response;
    } catch (error) {
      throw error as ApiError;
    }
  }

  static async getFollowUpByLeadId(leadId: number): Promise<ApiResponse<any>> {
    try {
      const response = await apiClient.get<any>(
        LEAD_ENDPOINTS.GET_FOLLOW_UP_BY_LEAD_ID(leadId)
      );
      return response;
    } catch (error) {
      throw error as ApiError;
    }
  }

  // static async updateFollowUp(id: number, payload: any): Promise<ApiResponse<any>> {
  //   try {
  //     const response = await apiClient.put<any>(
  //       LEAD_ENDPOINTS.UPDATE_FOLLOW_UP(id),
  //       payload
  //     );
  //     return response;
  //   } catch (error) {
  //     throw error as ApiError;
  //   }
  // }

  static async updateFollowUpLead(payload: {
    followupId?: number;
    leadId: number;
    followUpFields: FollowUpUpdatePayload
    lead: DynamicFormPayload;
  }): Promise<ApiResponse<any>> {
    try {
      const response = await apiClient.put<any>(
        LEAD_ENDPOINTS.UPDATE_FOLLOW_UP_LEAD,
        payload
      );
      return response;
    } catch (error) {
      throw handleApiError(error as ApiError);
    }
  }

  static async getFollowUpHistory(leadId: number): Promise<ApiResponse<any[]>> {
    try {
      const response = await apiClient.get<FollowUpHistoryItem[]>(
        LEAD_ENDPOINTS.GET_FOLLOW_UP_HISTORY_BY_LEAD_ID(leadId)
      );
      return response;
    } catch (error) {
      throw error as ApiError;
    }
  }
}

export default LeadsService;
