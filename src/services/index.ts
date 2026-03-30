/**
 * Services index
 * Central export point for all service modules
 */

export { default as AuthService } from './auth-service'
export { AuthService as authService } from './auth-service'

// export { default as LeadService } from './lead-service'
// export { LeadService as leadService } from './lead-service'

// export { default as AnalyticsService } from './analytics-service'
// export { AnalyticsService as analyticsService } from './analytics-service'

export { default as TemplateService } from './template-service'
export { TemplateService as templateService } from './template-service'

export { default as TenantAdminService } from './tenant-admin-service'
export { TenantAdminService as tenantAdminService } from './tenant-admin-service'

export { default as TenantService } from './tenant-service'
export { TenantService as tenantService } from './tenant-service'

export { default as TenantReferenceDataService } from './tenant-reference-data-service'
export { TenantReferenceDataService as tenantReferenceDataService } from './tenant-reference-data-service'

export { default as PlatformDashboardService } from './platform-dashboard-service'

export { TenantPreferencesService } from './tenant-preferences-service'