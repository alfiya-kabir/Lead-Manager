// Isolated template types for testing

import type { DynamicFieldType } from "./lead-types"


export interface ActiveTemplate {
  name: string
  id: number
}

export interface FieldDefinitionRequest {
  key: string
  type: string
  label: string
  description?: string
  required?: boolean
  isEditable?: boolean
  labels?: Record<string, string>
  validation?: Record<string, any>
  options?: string[]
  referenceDataKey?: string
  conditional?: Record<string, any>
  uiProperties?: Record<string, any>
}

export interface FieldDefinitionResponse extends FieldDefinitionRequest {
  order?: number
  sortOrder?: number
}

export interface WorkflowConfiguration {
  stages?: any[]
  transitions?: any[]
  automations?: Record<string, any>
}

export interface SalutationResponse {
  fieldId: number;
  fieldName: string;
  requiredFields: Array<{
    fieldName: string;
  }>;
}

export interface TemplateCreateRequest {
  name: string
  description?: string
  industry: string
  version?: string
  fields: FieldDefinitionRequest[]
  workflow?: WorkflowConfiguration
  referenceData?: Record<string, string[]>
  uiConfiguration?: Record<string, any>
  validationRules?: Record<string, any>
  category?: string
  tags?: string[]
  isPublic?: boolean
}

export interface TemplateUpdateRequest extends Partial<TemplateCreateRequest> {
  id: number
}

export interface TemplateResponse {
  id: number
  name: string
  description?: string
  industry: string
  version: string
  status: string
  category?: string
  tags?: string[]
  isPublic: boolean
  createdAt: string
  updatedAt: string
  deployedAt?: string
  createdBy?: number
  createdByName?: string
  deployedBy?: number
  deployedByName?: string
  fieldCount: number
  tenantCount: number
  leadCount: number
  edit?: boolean
  fields?: FieldDefinitionResponse[]
  workflow?: Record<string, any>
  referenceData?: Record<string, string[]>
  uiConfiguration?: Record<string, any>
  validationRules?: Record<string, any>
  statistics?: Record<string, any>
  salutation?: SalutationResponse;
  dynamicField?: Array<{ // Changed name from dynamicFields to dynamicField
    dynamicFieldName: string; // Added this property
    dynamicFieldType: DynamicFieldType; // Added this property
    dataItem?: Array<{ itemLabel: string; sortOrder?: number; }>; // Added this property
    default?: string | boolean; // Added this property, allowing string or boolean
    sortOrder: number;
    required?: string | boolean; // Changed type to allow string or boolean
  }>;
  workflowTransitions?: Array<{
    fromStatus: string;
    toStatus: string;
    level: number;
  }>;
}

export interface TemplateSearchRequest {
  search?: string
  industry?: string
  category?: string
  tags?: string[]
  status?: string
  page?: number
  size?: number
  sortDir?: string
}

export interface TemplateDeployRequest {
  templateId: number
  tenantIds?: number[]
  deployToAll?: boolean
  notes?: string
}

export interface TemplatePreviewResponse {
  templateId: number
  previewData: {
    sampleFields: Record<string, any>
    sampleWorkflow: any[]
    sampleAnalytics: Record<string, any>
  }
  validationResults: {
    isValid: boolean
    errors: string[]
    warnings: string[]
  }
}

export interface TemplateUsageResponse {
  templateId: number
  templateName: string
  totalTenants: number
  activeTenants: number
  totalLeads: number
  avgLeadsPerTenant: number
  conversionRate: number
  usageByTenant: Array<{
    tenantId: number
    tenantName: string
    leadCount: number
    lastUsed: string
  }>
}

export interface TemplateHeader {
  fieldName: string;
  fieldId?: number;
}