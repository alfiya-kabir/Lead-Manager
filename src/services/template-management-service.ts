/**
 * Template Management Service
 * Aggregates all API calls used in the Templates Management module
 */

import { TemplateService } from './template-service';
import TenantService, { type StaticField } from './tenant-service';
import TenantReferenceDataService from './tenant-reference-data-service';
import { apiClient } from '@/lib/api-client';

export class TemplateManagementService {
    /**
     * Core Template Operations (Delegated to TemplateService)
     */
    static getTemplates = TemplateService.getTemplates.bind(TemplateService);
    static getTemplateById = TemplateService.getTemplateById.bind(TemplateService);
    static createTemplate = TemplateService.createTemplate.bind(TemplateService);
    static updateTemplate = TemplateService.updateTemplate.bind(TemplateService);
    static deleteTemplate = TemplateService.deleteTemplate.bind(TemplateService);
    static deployTemplate = TemplateService.deployTemplate.bind(TemplateService);
    static previewTemplate = TemplateService.previewTemplate.bind(TemplateService);
    static previewLeadForm = TemplateService.previewLeadForm.bind(TemplateService);
    static getTemplateUsage = TemplateService.getTemplateUsage.bind(TemplateService);
    static searchTemplates = TemplateService.searchTemplates.bind(TemplateService);
    static validateTemplate = TemplateService.validateTemplate.bind(TemplateService);
    static getAvailableFieldTypes = TemplateService.getAvailableFieldTypes.bind(TemplateService);
    static getIndustryCategories = TemplateService.getIndustryCategories.bind(TemplateService);

    /**
     * Lead Form Static Fields (Delegated to TenantService)
     */
    static getStaticFields = TenantService.getStaticFields.bind(TenantService);

    /**
     * Reference Data & Categories (Delegated to TenantReferenceDataService)
     */
    static getTemplateCategoryKeys = TenantReferenceDataService.getTemplateCategoryKeys.bind(TenantReferenceDataService);
    static setTenantId = TenantReferenceDataService.setTenantId.bind(TenantReferenceDataService);

    /**
     * Workflow & Transitions
     */
    static async getWorkflowTransitions(): Promise<any> {
        const response = await apiClient.get<any>('/api/common/template/workflow-transition');
        return response.data;
    }
}

export default TemplateManagementService;
