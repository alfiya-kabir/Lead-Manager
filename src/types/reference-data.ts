/**
 * Tenant Reference Data Types
 * TypeScript type definitions for tenant-specific reference data system
 */

// ========================================
// CORE ENTITY TYPES
// ========================================

export interface TenantReferenceCategory {
  id: number
  tenantId: number
  categoryKey: string
  fieldKey?: string
  categoryName: string
  description?: string
  hierarchical: boolean
  active: boolean
  createdAt: string
  updatedAt: string
  createdBy: number
  displayName?: string
  fieldType?: string;
  metadata?: any[];
  referenceData?: TenantReferenceData[];
  fieldNames:any
}

export interface TenantReferenceData {
  id: number
  tenantId: number
  categoryId: number
  categoryKey: string
  itemKey: string
  name: string
  description?: string
  parentId?: number
  parentName?: string
  sortOrder: number
  active: boolean
  metadata?: Record<string, any>
  createdAt: string
  updatedAt: string
  hasChildren?: boolean
  level?: number
  custom?:string
}

// ========================================
// REQUEST/RESPONSE TYPES
// ========================================

export interface CreateCategoryRequest {
  categoryKey: string
  categoryName: string
  description?: string
  hierarchical?: boolean
  active?: boolean
  fieldType?: string;
  dataItems?: any[];
}

export interface UpdateCategoryRequest {
  categoryName?: string
  description?: string
  hierarchical?: boolean
  active?: boolean
}

export interface CreateReferenceDataRequest {
  itemKey: string
  name: string
  description?: string
  parentId?: number
  sortOrder?: number
  active?: boolean
  metadata?: Record<string, any>
}

export interface UpdateReferenceDataRequest {
  itemKey?: string
  name?: string
  description?: string
  parentId?: number
  sortOrder?: number
  active?: boolean
  metadata?: Record<string, any>
}

export interface BulkReferenceDataRequest {
  items: CreateReferenceDataRequest[]
  skipDuplicates?: boolean
  validateHierarchy?: boolean
}

export interface BulkOperationResponse {
  successCount: number
  failureCount: number
  totalRequested: number
  successful: Array<{
    itemKey: string
    id: number
    name: string
  }>
  failed: Array<{
    itemKey: string
    error: string
    reason: string
  }>
  hasErrors: boolean
}

// ========================================
// VALIDATION AND UTILITY TYPES
// ========================================

export interface HierarchyValidationResult {
  valid: boolean
  issues: Array<{
    type: 'orphaned' | 'circular' | 'missing_parent'
    itemId: number
    itemName: string
    description: string
  }>
}

export interface CacheStats {
  size: number
  entries: Array<{
    key: string
    age: number
    ttl: number
  }>
}

// ========================================
// SERVICE CONFIGURATION TYPES
// ========================================

export interface GetCategoriesOptions {
  active?: boolean
  hierarchical?: boolean
  inUse?: boolean
  useCache?: boolean
}

export interface GetReferenceDataOptions {
  active?: boolean
  search?: string
  useCache?: boolean
}

export interface CacheOptions {
  useCache?: boolean
  force?: boolean
}

// ========================================
// HIERARCHICAL DATA TYPES
// ========================================

export interface HierarchicalReferenceData extends TenantReferenceData {
  children?: HierarchicalReferenceData[]
}

export interface HierarchyLevel {
  categoryKey: string
  label: string
  placeholder: string
  icon?: React.ReactNode
  required?: boolean
  disabled?: boolean
}

export interface HierarchicalSelection {
  level: number
  value: string | number | null | Record<string, any> | undefined
  item: TenantReferenceData
  path: string[]
}

// ======================================== 
// Dynamic Field View Types
// ========================================
export interface ReferenceDataItem {
  id: number;
  categoryKey: string;
  itemKey: string;
  uiLabels: Array<{ uiLabel: string; languageCode: string }>;
  sortOrder: number;
  active: boolean;
}

export interface FieldName {
  fieldName: string;
  languageCode: string;
}

export interface CategoryDetail {
  id: number;
  categoryKey: string;
  fieldNames: FieldName[];
  description?: string;
  hierarchical: boolean;
  active: boolean;
  fieldType: string;
  referenceData: ReferenceDataItem[];
  createdAt: string;
  updatedAt: string;
  createdBy: number;
  updatedBy: number;
  version: string;
  edit: boolean;
  archived: boolean;
}