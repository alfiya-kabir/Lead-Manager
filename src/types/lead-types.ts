/**
 * Types for dynamic lead form fields
 */

import type { ApiError } from '@/lib/api-client';

import type { FormField } from "./forms";

export interface DataItem {
  sortOrder: number;
  itemLabel: string;
}

// Define the possible dynamic field types
export type DynamicFieldType =
  | 'TEXT'
  | 'EMAIL'
  | 'PHONE'
  | 'DROPDOWN'
  | 'DROPDOWN_URL'
  | 'TRANSITION_DROPDOWN_URL'
  | 'DATETIME'
  | 'BOOLEAN'
  | 'CHECKBOX'
  | 'TEXTAREA'
  | 'MULTISELECT'
  | 'CURRENCY'
  | 'NUMBER'
  | 'DECIMAL'
  | 'DATE'
  | 'TIME'
  | 'RADIO'
  | 'URL';

// Need to remove later and replace use cases with FormField from forms.ts
export interface DynamicField {
  dynamicFieldType: DynamicFieldType;
  dataItem: DataItem[];
  default?: boolean;
  dynamicFieldName: string;
  sortOrder: number;
  value?: any;
  dynamicFieldId?: number;
  required?: boolean;
  salutation?: boolean;
  placeholder?: string;
  isEditable?: boolean;
  label?: string;
  formFieldName?: string;
  helperText?: string;
  dependsOn?: {
    field: string;
    value: any;
  };
}

export interface LeadFormViewResponse {
  dynamicField: FormField[];
  tenantId: number;
  templateId?: number;
  status?: string;
  message?: string;
  salutationData?: any;
  id?: number;
}

export interface LeadFormViewErrorResponse {
  message: string;
  status: string;
}

export interface FormTemplateResponse {
  dynamicField: DynamicField[];
  tenantId: number;
  templateId: number;
}

export interface SourceTypeOption {
  code: string;
  displayName: string;
}

// Form state types
export interface FormState {
  values: Record<string, any>;
  errors: Record<string, string>;
  touched: Record<string, boolean>;
}

// Field component props
export interface BaseFieldProps {
  field: DynamicField;
  value: any;
  error?: string;
  touched?: boolean;
  onChange: (fieldName: string, value: any) => void;
  onBlur: (fieldName: string) => void;
  disabled?: boolean;
}

export interface FieldComponentProps extends BaseFieldProps {
  // Will be extended by specific field components
}

export interface Lead {
  id: number;
  name?: string;
  email?: string;
  phone?: string;
  status?: string;
  source?: string;
  createdAt?: string;
  updatedAt?: string;
  version?: number;
  assignedTo?: number;
  assignedToName?: string;
  [key: string]: any;
}

// Status-wise lead data from pipeline API
export interface PipelineStatusData {
  status: string;
  data: Lead[];
}

// Metadata for status counts
export interface StatusMetadata {
  status: string;
  count: number;
}

// Pipeline pagination data from API
export interface PipelinePaginationData {
  content: PipelineStatusData[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  hasNext: boolean;
  hasPrevious: boolean;
  cardData: PipelineStats;
  metadata: StatusMetadata[];
}

// Header item from API
export interface LeadHeader {
  id: number;
  fieldName: string;
  sortOrder: number;
}

// Pagination data from API (for regular list view)
export interface LeadsPaginationData {
  content: Lead[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  hasNext: boolean;
  hasPrevious: boolean;
  totalHierarchicalCategories: number;
  activeCategory: number;
  totalInActiveCategory: number;
  cardData: LeadStats;
  headers: LeadHeader[];
  tabCount?: {
    activeLeads: number | 'N/A';
    closedLeads: number | 'N/A';
    actionRequiredLeads: number | 'N/A';
    allLeads: number | 'N/A';
  };
}

// Widget item from API
export interface LeadWidget {
  id: number;
  fieldName: string;
  sortOrder: number;
  fieldType: string;
  value: string;
  code: string;
}

// Stats data from API
export interface PipelineStats {
  totalLeads: number;
  totalActiveLeads: number;
  totalClosedLeads: number;
  totalThisMonthLeads: number;
}

export type LeadStats = LeadWidget[];

// Full API response
export interface LeadsApiResponse {
  success: boolean;
  message: string;
  data: LeadsPaginationData;
  timestamp: string;
}

// Props for table components
export interface LeadsTableProps {
  leads: Lead[];
  loading: boolean;
  sortConfig: SortConfig;
  onSort: (field: SortField) => void;
  onEdit?: (leadId: number, field: string, value: any) => void;
  onView: (lead: Lead) => void;
  onDelete: (leadId: number) => void;
  onHistory: (lead: Lead) => void;
}

export interface TableRowProps {
  lead: Lead;
  headers?: LeadHeader[];
  onEdit?: (leadId: number, field: string, value: any) => void;
  onView: (lead: Lead) => void;
  onDelete: (leadId: number) => void;
  onHistory: (lead: Lead) => void;
}

export interface ActionButtonsProps {
  lead: Lead;
  onView: (lead: Lead) => void;
  onDelete: (leadId: number) => void;
  onHistory: (lead: Lead) => void;
}

// Sorting types
export type SortField = 'name' | 'createdAt';
export type SortDirection = 'asc' | 'desc';

export interface SortConfig {
  field: SortField;
  direction: SortDirection;
}

// Inline editing types
export interface InlineEditProps {
  value: any;
  leadId: number;
  field: string;
  onSave: (leadId: number, field: string, value: any) => void;
  onCancel: () => void;
}

// Filter types (extend as needed)
export interface LeadFilters {
  search?: string;
  status?: string;
  source?: string;
  assignedTo?: string;
  segregationStatus?: string;
  sort?: string;
  order?: string;
  page?: number;
  size?: number;
  startDate?: string;
  endDate?: string;
  [key: string]: any;
}

// Hook return type
export interface UseLeadsDataReturn {
  leads: Lead[];
  loading: boolean;
  isInitialLoad: boolean;
  error: ApiError | null;
  pagination: {
    currentPage: number;
    pageSize: number;
    totalElements: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
  stats: LeadStats | null;
  headers: LeadHeader[];
  tabCount: {
    activeLeads: number | 'N/A';
    closedLeads: number | 'N/A';
    actionRequiredLeads: number | 'N/A';
    allLeads: number | 'N/A';
  } | null;
  refetch: () => void;
  setFilters: (filters: Partial<LeadFilters>) => void;
  setSorting: (field: SortField, direction: SortDirection) => void;
}

export interface LeadStatus {
  displayName: string;
  key: string;
}

export interface LeadStatusResponse {
  data: LeadStatus[];
  success: boolean;
  message: string;
}

export interface LeadUser {
  id: number;
  username: string;
}

export interface LeadUsersResponse {
  data: LeadUser[];
  success: boolean;
  message: string;
}

export interface LeadHistoryEntry {
  timestamp: string;
  updateDescription: string;
  email?: string;
  name?: string;
}

export interface LeadHistoryResponse {
  data: LeadHistoryEntry[];
  success: boolean;
  message: string;
}

export interface LeadHistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  lead?: {
    id: number;
    name?: string;
    status?: string;
    email?: string;
    createdAt?: string;
  };
  historyData?: Array<{
    timestamp: string;
    updateDescription: string;
  }>;
}

export interface LeadUpdateDrawerProps {
  onSuccess?: () => void;
}

// Bulk upload steps
export type bulkUploadStep =
  | 'initial'
  | 'uploading'
  | 'polling'
  | 'validationResult'
  | 'saving';

export interface LeadViewResponse {
  success: boolean;
  message: string | null;
  data: {
    staticFields: { [key: string]: string };
    tenantId: number;
    dynamicFields: { [key: string]: string | boolean | number | null };
    templateId: number;
  };
  errors: string[] | null;
  errorCode: string | null;
  timestamp: string;
  path: string | null;
  requestId: string | null;
}

export interface FollowUpUpdatePayload {
  leadId: number;
  followupComments?: string;
  followupCallResultType: string;
  followupCallRemark?: string;
  followupVisitType: string;
  followupVisitRemark?: string;
  visitDate?: string; // ISO string format
}

export interface FollowupFormData {
  callResult: string;
  remarks: string;
  visitType: string;
  visitDate: Date | null;
  visitRemarks: string;
  // leadStatus: string;
}

export interface SubscriberPreferenceRequest {
  tenantId: number;
  templateId: number;
  pageSize: number;
  sourceType: {
    code: string;
    displayName: string;
    sortOrder: number;
  }[];
  module: string;
  listPreferences: {
    fieldName: string;
    fieldId?: number;
    sortOrder: number;
  }[];
  cardPreferences: {
    fieldName: string;
    sortOrder: number;
    fieldType: string;
  }[];
}

export interface DropdownOptionType {
  code: string;
  displayName: string;
}

export interface DownloadLeadsParams {
  sort?: string;
  order?: 'asc' | 'desc';
  search?: string;
  status?: string;
  source?: string;
  assignedTo?: string;
  fileType?: 'csv' | 'excel';
  fromDate?: string;
  toDate?: string;
  segregationStatus?: string;
  advanceFilter?: Array<{ field: string; value: string | boolean }>;
}
export interface DownloadLeadsResponse {
  success: boolean;
  message: string;
  data: {
    fileName: string;
    downloadPath: string;
  };
}

export interface FollowUpHistoryItem {
  id: number;
  leadId: number;
  followupComments: string | null;
  followupType: string | null;
  followupStatus: string | null;
  followupCallResultType: {
    code: string;
    displayName: string;
  };
  followupCallRemark: string | null;
  callDate: string; // ISO string format
  followupVisitType: {
    code: string;
    displayName: string;
  };
  followupVisitRemark: string | null;
  visitDate: string | null; // ISO string format
  isCompleted: boolean;
  furtherFollowupRequired: boolean;
  createdAt: string; // ISO string format
  updatedAt: string; // ISO string format
  createdBy: number;
  createdByName: string;
  updatedBy: number;
  updatedByName: string | null;
}