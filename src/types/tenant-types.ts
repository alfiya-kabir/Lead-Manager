// Tenant types as JavaScript exports

// export const TenantCreateRequest = {}
// export const TenantResponse = {}
// export const TenantUpdateRequest = {}
// export const AdminUserRequest = {}
// export const TenantProvisioningRequest = {}
// export const TenantProvisioningResult = {}
// export const TemplateAssignmentRequest = {}
// export const TenantUserCreateRequest = {}
// export const TenantHealthResponse = {}
// Tenant types as TypeScript interfaces

export interface TenantCreateRequest {
  tenantKey: string
  name: string
  description: string
  industryTemplateId: number
  languageDefault: string
  timezone: string
  currencyCode: string
  currencySymbol: string
  currencyDecimalPlaces: number
  dateFormat: string
  timeFormat: string
  numberFormat: string
  subscriptionTier: string
  maxUsers: number
  maxLeads: number
  adminUser: {
    username: string
    email: string
    password: string
    firstName: string
    lastName: string
    phone?: string
  }
}

export interface TenantResponse {
  id: number
  name: string
  industry?: string
  createdAt: string
  status?: string
  subscriptionPlan?: string
  displayName?: string
  organizationName?: string
  tenantKey?: string
  subdomain?: string
  maxUsers?: number
  maxLeads?: number
  domainName?: string
  adminName?: string
  adminEmail?: string
  tenantName?: string
  description?: string
  industryTemplateId?: number
  languageDefault?: string
  timezone?: string
  currencyCode?: string
  currencySymbol?: string
  currencyDecimalPlaces?: number
  dateFormat?: string
  timeFormat?: string
  numberFormat?: string
  subscriptionTier?: string
  updatedAt: string | undefined
  currency:string
  primaryLanguage:string
  adminFirstName?:string
  adminLastName?:string
  phoneNumber?:string
  provisioningStatus?:string
  fullDomainName?:string
  maxStorageGb?:number
}

export interface TenantUpdateRequest {
  name?: string
  industry?: string
}

export interface AdminUserRequest {
  email: string
  firstName: string
  lastName: string
}

export interface TenantProvisioningRequest {
  tenantId: number
}

export interface TenantProvisioningResult {
  success: boolean
  message?: string
}

export interface TemplateAssignmentRequest {
  tenantId: number
  templateId: number
}

export interface TenantUserCreateRequest {
  email: string
  role: string
  tenantId: number
}

export interface TenantHealthResponse {
  status: string
  lastChecked: string
}

