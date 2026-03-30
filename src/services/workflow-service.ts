import { apiClient, type ApiResponse } from '@/lib/api-client';
import type { WorkflowTrigger, PaginatedData, WorkflowAction, BackendWorkflow } from '@/types/workflow-types';
import type { Workflow } from '@/shared/schema';

const BASE_WORKFLOW_URL = '/api/v1/workflows';

export interface WorkflowSearchRequest {
  page?: number;
  size?: number;
  sort?: string;
  order?: string;
  search?: string;
  status?: string[];
}

export class WorkflowService {
  static async getWorkflowList(searchParams?: WorkflowSearchRequest): Promise<any> {
    try {
      const params = new URLSearchParams();

      if (searchParams?.page !== undefined) params.append('page', searchParams.page.toString());
      if (searchParams?.size !== undefined) params.append('size', searchParams.size.toString());
      if (searchParams?.search) params.append('search', searchParams.search);
      if (searchParams?.status && searchParams.status.length > 0) {
          searchParams.status.forEach(st => params.append('status', st));
      }
      if (searchParams?.sort) params.append('sort', searchParams.sort);
      if (searchParams?.order) params.append('order', searchParams.order);

      const queryString = params.toString();
      const endpoint = queryString ? `${BASE_WORKFLOW_URL}?${queryString}` : BASE_WORKFLOW_URL;

      const response = await apiClient.get<any>(endpoint);
      return response;
    } catch (error) {
      throw error;
    }
  }

  static async getWorkflowTriggers(page = 0, size = 10, search?: string): Promise<ApiResponse<PaginatedData<WorkflowTrigger>>> {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        size: size.toString()
      });
      if (search) params.append('search', search);

      const response = await apiClient.get<PaginatedData<WorkflowTrigger>>(`/triggers?${params.toString()}`);
      return response;
    } catch (error) {
      console.error('Error fetching workflow triggers:', error);
      throw error;
    }
  }

  static async getActionsByTriggerId(triggerId: number, search?: string): Promise<ApiResponse<WorkflowAction[]>> {
    try {
      const params = new URLSearchParams({
        triggerId: triggerId.toString()
      });
      if (search) params.append('search', search);

      const response = await apiClient.get<WorkflowAction[]>(`/triggers/get-actions?${params.toString()}`);
      return response;
    } catch (error) {
      console.error('Error fetching workflow actions:', error);
      throw error;
    }
  }

  static async getTriggerSchema(triggerId: number): Promise<ApiResponse<any>> {
    try {
      const response = await apiClient.get<any>(`/triggers/get-trigger-schema?triggerId=${triggerId}`);
      return response;
    } catch (error) {
      console.error('Error fetching trigger schema:', error);
      throw error;
    }
  }

  static async getConditionFields(actionId: number): Promise<ApiResponse<any>> {
    try {
      const response = await apiClient.get<any>(`/triggers/conditions/fields?actionId=${actionId}`);
      return response;
    } catch (error) {
      console.error('Error fetching condition fields:', error);
      throw error;
    }
  }

  static async getConditionProperties(): Promise<ApiResponse<any>> {
    try {
      const response = await apiClient.get<any>('/triggers/conditions/properites');
      return response;
    } catch (error) {
      console.error('Error fetching condition properties:', error);
      throw error;
    }
  }

  static async getActionSchema(actionId: number): Promise<ApiResponse<any>> {
    try {
      const response = await apiClient.get<any>(`/triggers/get-action-schema?actionId=${actionId}`);
      return response;
    } catch (error) {
      console.error('Error fetching action schema:', error);
      throw error;
    }
  }

  static async getWorkflowById(id : string | number): Promise<ApiResponse<BackendWorkflow>> {
    try {
      const response = await apiClient.get<BackendWorkflow>(`/api/v1/workflows/${id}`);
      return response;
    } catch (error) {
      console.error(`Error fetching workflow with ID ${id}:`, error);
      throw error;
    }
  }

  static async saveWorkflow(payload: any): Promise<ApiResponse<any>> {
    try {
      const response = await apiClient.post<any>('/api/v1/workflows', payload);
      return response;
    } catch (error) {
      console.error('Error saving workflow:', error);
      throw error;
    }
  }

  static async updateWorkflow(id: string | number, payload: any): Promise<ApiResponse<any>> {
    try {
      const response = await apiClient.put<any>(`/api/v1/workflows/${id}`, payload);
      return response;
    } catch (error) {
      console.error(`Error updating workflow with ID ${id}:`, error);
      throw error;
    }
  }
  static async deleteWorkflow(id: string | number): Promise<ApiResponse<any>> {
    try {
      const response = await apiClient.delete<any>(`${BASE_WORKFLOW_URL}/${id}`);
      return response;
    } catch (error) {
      throw error;
    }
  }
}
