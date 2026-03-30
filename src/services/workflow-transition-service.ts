import { apiClient } from '@/lib/api-client';
import type { WorkflowTransition, FollowupLevel, DynamicField } from '@/types';

interface CreateWorkflowRequest {
  name: string;
  category: string;
  followupLevel: FollowupLevel[];
  submitOption: 'DRAFT' | 'PUBLISHED';
}

class WorkflowTransitionService {
  private endpoint = '/api/platform/workflow';

  async getWorkflowTransitions(tenantId: string) {
    try {
      const response = await apiClient.get(`${this.endpoint}?tenantId=${encodeURIComponent(tenantId)}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async getWorkflowTransition(id: string) {
    try {
      const response = await apiClient.get(`${this.endpoint}/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async createWorkflowTransition(data: CreateWorkflowRequest) {
    try {
      const response = await apiClient.post(`${this.endpoint}`, data);
      return response.data;
    } catch (error) {
      console.error('Error creating workflow transition:', error);
      throw error;
    }
  }

  async updateWorkflowTransition(id: string, data: Partial<CreateWorkflowRequest>) {
    try {
      const response = await apiClient.put(`${this.endpoint}/${id}`, data);
      return response.data;
    } catch (error) {
      console.error('Error updating workflow transition:', error);
      throw error;
    }
  }

  async deleteWorkflowTransition(id: string) {
    try {
      const response = await apiClient.delete(`${this.endpoint}/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting workflow transition:', error);
      throw error;
    }
  }

  // Method to set tenant ID if needed
  setTenantId(tenantId: string) {
    // Placeholder method - actual implementation may vary based on your API client
    console.log('Setting tenant ID:', tenantId);
  }
}

export default new WorkflowTransitionService();