// Common types
export interface BaseEntity {
  id: any // Backend uses Long (number), frontend may use string
  createdAt: string
  updatedAt: string
}

// Lead-related types (matches backend LeadResponse DTO)
export interface Lead extends BaseEntity {
  // Personal Information
  firstName: string
  lastName: string
  email: string
  phone?: string
  company?: string
  position?: string
  industry?: string
  education?: {
    currentGrade?: string
    interestedGrades?: string[]
    schoolName?: string
    parentName?: string
    studentName?: string
    tourScheduled?: boolean
    tourDate?: string
    subjects?: string[]
  }
  alternatePhone?: string
  dateOfBirth?: string
  gender?: string
  campaign?: string
  tags?: any
  notes?: string
  lastContactDate?: string
  nextFollowUpDate?: string
  followUpStage?: FollowUpStage
  attribution?: Record<string, any>
  interactions?: any

  // Lead Details
  source?: string
  status: string // Backend uses string, not enum
  score?: number
  leadScore?: number
  assignedTo?: number | string | undefined// Backend uses Long (number), kanban uses string
  stage?: string

  // Custom Fields (dynamic based on industry template)
  customFields?: Record<string, string | number | boolean | string[]>

  // Version for optimistic locking
  version?: number
  address?: Record<string, string>

  // Additional fields for compatibility
  value?: number
  lastContactedAt?: string
  nextFollowUp?: string | number
}

// Extended Lead interface for complex UI features (future use)
export interface ExtendedLead extends Lead {
  // Contact Information
  alternatePhone?: string
  dateOfBirth?: string
  gender?: 'male' | 'female' | 'other'
  address?: {
    street: string
    city: string
    state: string
    zipCode: string
    country: string
  }

  // Campaign and tracking
  campaign?: string
  tags?: string[]
  notes?: string

  // Education-specific fields (industry template)
  education?: {
    currentGrade?: string
    interestedGrades?: string[]
    schoolName?: string
    parentName?: string
    studentName?: string
    tourScheduled?: boolean
    tourDate?: string
    subjects?: string[]
  }

  // Follow-up Information
  lastContactDate?: string
  nextFollowUpDate?: string
  followUpStage?: FollowUpStage

  // Campaign Attribution
  attribution?: {
    source: string
    medium: string
    campaign: string
    content?: string
    term?: string
    landingPage?: string
    referrer?: string
    userAgent?: string
    ipAddress?: string
  }

  // Interaction History
  interactions?: Interaction[]
}

export type LeadStatus =
  | 'new'
  | 'contacted'
  | 'qualified'
  | 'proposal'
  | 'negotiation'
  | 'closed-won'
  | 'closed-lost'
  | 'nurturing'

export type FollowUpStage =
  | 'initial-contact'
  | 'information-gathering'
  | 'proposal-discussion'
  | 'decision-making'
  | 'post-sale'

export interface Interaction extends BaseEntity {
  id: number
  leadId: string
  type: 'call' | 'email' | 'meeting' | 'note' | 'task'
  subject: string
  description: string
  outcome?: string
  scheduledDate?: string
  completedDate?: string
  duration?: number
  attachments?: string[]
  userId: string
}

// Campaign types
export interface Campaign extends BaseEntity {
  name: string
  description: string
  type: 'email' | 'social' | 'ppc' | 'content' | 'event' | 'referral'
  status: 'active' | 'paused' | 'completed' | 'draft'
  budget: number
  spent: number
  startDate: string
  endDate?: string
  targetAudience: string
  goals: string[]
  metrics: CampaignMetrics
  leads: string[] // Lead IDs
}

export interface CampaignMetrics {
  impressions: number
  clicks: number
  conversions: number
  cost: number
  roi: number
  ctr: number
  conversionRate: number
}

// Submodule-level permission
export interface SubModulePermission {
  subModule: string
  actions: string[]
}

// Module-level permission as returned by backend
export interface ModulePermission {
  module: string
  haveSubmodule: boolean
  permission: SubModulePermission[]
}

// User types
export interface User extends BaseEntity {
  firstName: string
  lastName: string
  email: string
  role: UserRole
  permissions: ModulePermission[]
  isActive: boolean
  lastLoginAt?: string
  avatar?: string,
  roleNames?: string
  username?: string
  userType?: string
  tenantId?: number
  tenantKey?: string
  language?: string
  timezone?: string
  currency?: string
}

export type UserRole =
  | 'admin'
  | 'manager'
  | 'agent'
  | 'viewer'
  | 'PLATFORM_ADMIN'
  | 'TENANT_ADMIN'
  | 'TENANT_USER'
  | 'SUPER_ADMIN'
  | 'TEMPLATE_DESIGNER'
  | 'PLATFORM_SUPPORT'
  | 'DEPARTMENT_MANAGER'
  | 'MARKETING_TEAM'

export interface Permission {
  resource: string
  actions: string[]
}

// Appointment types
export interface Appointment extends BaseEntity {
  leadId: string | number
  title: string
  description?: string
  startTime: string
  endTime: string
  location?: string
  type: 'in-person' | 'phone' | 'video' | 'tour'
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no-show'
  attendees: string[] // User IDs
  reminders: AppointmentReminder[]
  notes?: string
}

export interface AppointmentReminder {
  type: 'email' | 'sms' | 'notification'
  timeBeforeMinutes: number
  sent: boolean
}

// Analytics types - Updated to match backend API responses
export interface AnalyticsData {
  period: 'today' | 'week' | 'month' | 'quarter' | 'year'
  metrics: {
    totalLeads: number
    newLeads: number
    qualifiedLeads: number
    conversionRate: number
    averageScore: number
    totalRevenue: number
    averageDealSize: number
  }
  chartData: ChartDataPoint[]
  sourcesBreakdown: SourceBreakdown[]
  stageDistribution: StageDistribution[]
}

// Backend Analytics API Response Types - Matching Java DTOs exactly

// KPI Card from backend DashboardMetricsResponse
export interface KpiCard {
  title: string
  value: number
  formattedValue: string
  unit: string
  changePercentage?: number
  changeDirection: 'up' | 'down' | 'neutral'
  trendData?: number[]
  category: string
  priority: number
}

// Chart Dataset from backend
export interface ChartDataset {
  label: string
  data: number[]
  color: string
  borderColor: string
  fill?: boolean
}

// Trend Chart from backend
export interface TrendChart {
  chartId: string
  chartType: 'line' | 'bar' | 'area'
  title: string
  xAxisLabel: string
  yAxisLabel: string
  datasets: ChartDataset[]
  timeLabels: string[]
}

// Funnel Stage from backend
export interface FunnelStage {
  stageName: string
  stageCount: number
  conversionRate: number
  dropOffCount: number
  dropOffRate: number
}

// Conversion Funnel Chart from backend
export interface ConversionFunnelChart {
  stages: FunnelStage[]
  overallConversionRate: number
  totalDropOff: number
}

// Performance Alert from backend
export interface PerformanceAlert {
  alertType: 'warning' | 'critical' | 'info'
  message: string
  metric: string
  currentValue: number
  thresholdValue: number
}

// Performance Indicators from backend
export interface PerformanceIndicators {
  conversionHealth: 'excellent' | 'good' | 'average' | 'poor'
  leadQualityHealth: 'excellent' | 'good' | 'average' | 'poor'
  roiHealth: 'excellent' | 'good' | 'average' | 'poor'
  activityHealth: 'excellent' | 'good' | 'average' | 'poor'
  alerts: PerformanceAlert[]
  recommendations: string[]
}

// Quick Stats from backend
export interface QuickStats {
  totalLeadsToday: number
  totalConversionsToday: number
  avgResponseTimeHours: number
  activeCampaigns: number
  topLeadSource: string
  topPerformingCampaign: string
  revenueToday: number
  currency: string
}

// Main Dashboard Metrics Response from backend
export interface DashboardMetricsResponse {
  tenantId: number
  lastUpdated: string // ISO datetime string
  kpiCards: KpiCard[]
  trendCharts: TrendChart[]
  conversionFunnel: ConversionFunnelChart
  performanceIndicators: PerformanceIndicators
  quickStats: QuickStats
}

// Legacy interfaces for backward compatibility
export interface DashboardMetrics {
  totalLeads: number
  qualifiedLeads: number
  newLeadsToday: number
  newLeadsThisWeek: number
  newLeadsThisMonth: number
  conversionRate: number
  averageScore: number
  totalRevenue: number
  averageDealSize: number
  revenueThisMonth: number
  dealsClosedThisMonth: number
}

// Lead trends data from backend
export interface LeadTrend {
  date: string
  newLeads: number
  qualifiedLeads: number
  convertedLeads: number
  totalLeads: number
}

// Campaign performance data
export interface CampaignPerformance {
  campaignId: number
  campaignName: string
  totalLeads: number
  qualifiedLeads: number
  convertedLeads: number
  conversionRate: number
  cost: number
  roi: number
  impressions: number
  clicks: number
  ctr: number
}

// Lead source performance data  
export interface SourcePerformance {
  source: string
  totalLeads: number
  qualifiedLeads: number
  convertedLeads: number
  conversionRate: number
  averageScore: number
  cost?: number
  roi?: number
}

// Executive summary data
export interface ExecutiveSummary {
  totalLeads: number
  leadsGrowthPercentage: number
  qualifiedLeads: number
  qualificationGrowthPercentage: number
  totalRevenue: number
  revenueGrowthPercentage: number
  averageDealSize: number
  dealSizeGrowthPercentage: number
  topPerformingSource: string
  topPerformingCampaign: string
  conversionRate: number
  conversionGrowthPercentage: number
}

// Date range filter for analytics
export interface AnalyticsDateRange {
  startDate: string // ISO date string
  endDate: string   // ISO date string
}

export interface ChartDataPoint {
  date: string
  value: number
  label?: string
}

export interface SourceBreakdown {
  source: string
  count: number
  percentage: number
  conversion: number
}

export interface StageDistribution {
  stage: string // Backend uses string, not enum
  count: number
  percentage: number
}

// Form types
export interface FormField {
  name: string
  label: string
  type: string | 'text' | 'email' | 'phone' | 'number' | 'textarea' | 'select' | 'multiselect' | 'date' | 'checkbox' | 'radio' | 'reference_dropdown' | 'reference_multiselect' | 'hierarchical_dropdown'
  required: boolean
  placeholder?: string
  options?: { value: string; label: string }[]
  validation?: {
    minLength?: number
    maxLength?: number
    pattern?: string
    min?: number
    max?: number
  }
  isEditable?: boolean
}

// Industry template types
export interface IndustryTemplate {
  id: string
  name: string
  description: string
  fields: FormField[]
  stages: FollowUpStage[]
  defaultSources: string[]
  scoreWeights: Record<string, number>
}

// API Response types
export interface ApiResponse<T> {
  data: T
  message?: string
  success: boolean
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number // Frontend 1-based pagination for UI
    limit: number
    total: number
    totalPages: number
  }
  content?: T[]
  cardData: {
    platformTemplates: number;
    activeCounts: number;
    draftCounts: number;
    totalCount: number;
  };
}

// Filter and sort types
export interface FilterOptions {
  status?: string[] // Backend uses string, not enum
  source?: string[]
  assignedTo?: string[]
  dateRange?: {
    start: string
    end: string
  }
  score?: {
    min: number
    max: number
  }
  tags?: string[]
}

export interface SortOptions {
  field: string
  direction: 'asc' | 'desc'
}

// Export types
export interface ExportOptions {
  format: 'csv' | 'excel' | 'pdf'
  fields: string[]
  filters?: FilterOptions
  dateRange?: {
    start: string
    end: string
  }
}

// Authentication types
export interface LoginRequest {
  email: string
  password: string
  tenantKey?: string
}

export interface SubModulePermission {
  subModule: string
  actions: string[]
}

export interface ModulePermission {
  module: string
  haveSubmodule: boolean
  permission: SubModulePermission[]
}

export interface AuthUser {
  id: number
  username: string
  email: string
  userType: 'PLATFORM_ADMIN' | 'TENANT_ADMIN' | 'TENANT_USER' | 'SUPER_ADMIN' | 'TEMPLATE_DESIGNER' | 'PLATFORM_SUPPORT' | 'DEPARTMENT_MANAGER' | 'MARKETING_TEAM' | 'PLATFORM_USER'
  tenantId?: number
  tenantKey?: string
  language?: string
  timezone?: string
  currency?: string
  dateFormat?: string
  timeFormat?: string
  avatar?: string
  permissions?: ModulePermission[] // Array of permission strings from backend
  languages?: any
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  tokenType: string
  expiresIn: number
  refreshExpiresIn: number
  tokenId: string
  sessionId: string
  user: AuthUser
  permissions?: ModulePermission[]
}

export interface TokenRefreshRequest {
  refreshToken: string
}

export interface TokenRevokeRequest {
  token: string
  tokenTypeHint?: 'access_token' | 'refresh_token'
}

export interface AuthState {
  user: AuthUser | null
  accessToken: string | null
  refreshToken: string | null
  sessionId: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

export interface LoginCredentials {
  email: string
  password: string
  tenantKey?: string
  rememberMe?: boolean
}

// Template system types - matching backend DTOs exactly

// Field definition types
export interface FieldDefinitionRequest {
  key: string;
  type: string;
  label: string;
  id?: string;
  sortOrder: number;
  description?: string
  required?: boolean
  isEditable?: boolean
  labels?: Record<string, string> // Multi-language labels
  validation?: Record<string, any>
  options?: string[] // For dropdown/select fields
  referenceDataKey?: string
  conditional?: Record<string, any> // Conditional logic
  uiProperties?: Record<string, any>
}

export interface FieldDefinitionResponse extends FieldDefinitionRequest {
  order?: number
}

// Workflow configuration types
export interface WorkflowTransition {
  id?: number
  from: string
  to: string
  name: string // This represents the transition level/name
  category?: string
  followupLevel?: FollowupLevel[]
  submitOption?: 'DRAFT' | 'PUBLISHED'
}

export interface FollowupLevel {
  fieldName: string
  fieldLevel: number
  dynamicFields?: DynamicField[]
}

export interface DynamicField {
  fieldName: string
  fieldId: number
  level: number
  fieldType: string
}

// Workflow Stage with all required properties
export interface WorkflowStage {
  id?: string
  key?: string
  name: string
  labels?: Record<string, string>
  color?: string
  order: number
  isInitial?: boolean
  isFinal?: boolean
  isClosedWon?: boolean
  description?: string
  isClosedLost?: boolean
  isDefault?: boolean
}

// Workflow Configuration to include properly typed stages
export interface WorkflowConfiguration {
  stages?: WorkflowStage[]
  transitions?: WorkflowTransition[]
  automations?: Record<string, any>
}

// Template creation request - matching backend DTO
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

// Template update request
export interface TemplateUpdateRequest extends Partial<TemplateCreateRequest> {
  id: number
}

// Template response - matching backend DTO
export interface TemplateResponse {
  id: number
  name: string
  description?: string
  industry: string
  version: string
  status: string
  category: string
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
  managedBy: string
  createdUnder: string,
}

// Template search and filtering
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

// Template deployment
export interface TemplateDeployRequest {
  templateId: number
  tenantIds?: number[]
  deployToAll?: boolean
  notes?: string
}

// Template preview
export interface TemplatePreviewResponse {
  templateId: number
  previewData: {
    sampleFields: Record<string, any>
    sampleWorkflow: WorkflowStage[]
    sampleAnalytics: Record<string, any>
  }
  validationResults: {
    isValid: boolean
    errors: string[]
    warnings: string[]
  }
}

// Template usage statistics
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

// Tenant management types - matching backend DTOs exactly

// Admin user for tenant creation
export interface AdminUserRequest {
  username: string
  email: string
  password: string
  firstName?: string
  lastName?: string
  phone?: string
}

// Tenant creation request - matching backend DTO
export interface TenantCreateRequest {
  tenantKey: string
  name: string
  description?: string
  industryTemplateId?: number

  // Localization settings
  languageDefault?: string
  timezone?: string
  currencyCode?: string
  currencySymbol?: string
  currencyDecimalPlaces?: number
  dateFormat?: string
  timeFormat?: string
  numberFormat?: string

  // Subscription settings
  subscriptionTier?: string
  maxUsers?: number
  maxLeads?: number

  // Admin user for the tenant
  adminUser?: AdminUserRequest
}

// Tenant subscription plans and status enums
export type SubscriptionPlan = 'BASIC' | 'STANDARD' | 'PREMIUM' | 'ENTERPRISE'
export type TenantStatus = 'PROVISIONING' | 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED'

// Tenant response - matching backend DTO
export interface TenantResponse {
  id: number
  tenantKey: string
  organizationName?: string
  displayName?: string
  description?: string

  // Domain Configuration
  domainName?: string
  subdomain?: string
  sslEnabled?: boolean
  fullDomainName?: string

  // Contact Information
  adminEmail?: string
  adminName?: string
  phoneNumber?: string

  // Localization Settings
  primaryLanguage?: string
  secondaryLanguage?: string
  timezone?: string
  currency?: string
  dateFormat?: string
  timeFormat?: string

  // Subscription and Billing
  subscriptionPlan?: SubscriptionPlan
  billingEmail?: string
  maxUsers?: number
  maxLeads?: number
  maxStorageGb?: number

  // Status and Lifecycle
  status?: TenantStatus
  provisioningStatus?: string
  provisioningError?: string
  activationDate?: string
  suspensionDate?: string

  // Database Schema Information
  databaseSchemaName?: string
  schemaMigrationStatus?: string
  schemaVersion?: string

  // Configuration and Features
  configurations?: Record<string, string>
  features?: Record<string, boolean>

  // Audit Information
  active?: boolean
  createdAt?: string
  updatedAt?: string
  version?: number
}

// Tenant provisioning request
export interface TenantProvisioningRequest {
  tenantId: number
  templateId?: number
  provisioningOptions?: Record<string, any>
}

// Tenant provisioning result
export interface TenantProvisioningResult {
  tenantId: number
  provisioningStatus: string
  databaseSchema?: string
  domainConfiguration?: Record<string, any>
  provisioningLog?: string[]
  errors?: string[]
}

// Template assignment
export interface TemplateAssignmentRequest {
  tenantId: number
  templateId: number
  assignedBy?: number
  notes?: string
}

// Tenant user creation
export interface TenantUserCreateRequest {
  tenantId: number
  username: string
  email: string
  password: string
  firstName?: string
  lastName?: string
  phone?: string
  role?: string
  permissions?: string[]
}

// Tenant health status
export interface TenantHealthResponse {
  tenantId: number
  tenantKey: string
  overall: 'healthy' | 'warning' | 'critical'
  database: {
    status: string
    connectionHealth: boolean
    schemaVersion: string
    lastMigration?: string
  }
  application: {
    status: string
    uptime: string
    lastActivity?: string
  }
  resources: {
    diskUsage: number
    leadCount: number
    userCount: number
    storageUsed: number
  }
  issues?: Array<{
    severity: 'info' | 'warning' | 'error'
    message: string
    timestamp: string
  }>
}

// Lead Form Types
export interface LeadFormData {
  firstName: string
  lastName: string
  email: string
  phone?: string
  source?: string
  status: LeadStatus
  score?: number
  assignedTo?: number | string | undefined
  customFields?: Record<string, string>
}

// Create Lead Request Type for API integration
export interface CreateLeadRequest {
  firstName: string
  lastName: string
  email: string
  phone?: string
  source?: string
  status: LeadStatus
  score?: number
  assignedTo?: number | string[] | undefined
  customFields?: Record<string, string>
}

// Tenant Context Types
export interface TenantContext {
  id?: number
  tenantId: number
  tenantKey?: string
  tenantName: string
  industryType?: string
  timezone?: string
  language?: string
  currency?: string
  dateFormat?: string
  status?: TenantLifecycleStatus
  subscriptionPlan?: SubscriptionPlan
  features?: Record<string, boolean>
  limits?: {
    maxUsers: number
    maxLeads: number
    maxCampaigns: number
    storageGB: number
  }
  industry?: string // Optional industry for tenant
}

// Tenant User (for store)
export interface TenantUser {
  id: number
  tenantId: number
  username: string
  email: string
  firstName?: string
  lastName?: string
  role: string
  permissions: string[]
  isActive: boolean
  createdAt: string
  updatedAt: string
}

// Tenant Lifecycle Status
export type TenantLifecycleStatus =
  | 'draft'
  | 'provisioning'
  | 'active'
  | 'suspended'
  | 'deactivating'
  | 'terminated'

// Template Complexity Enum
export type TemplateComplexity = 'simple' | 'moderate' | 'complex' | 'enterprise'


// Field Definition for templates (legacy support)
export interface FieldDefinition {
  key: string
  type: string
  label: string | Record<string, string>
  description?: string
  required: boolean
  validation?: Record<string, any>
  options?: string[]
  referenceDataKey?: string
  conditional?: Record<string, any>
  uiProperties?: Record<string, any>
  showInTable?: boolean
  sortable?: boolean
  order?: number
  defaultValue?: string | number | boolean
  placeholder?: string | Record<string, string>
  helpText?: string | Record<string, string>
}

// Template Configuration for dynamic UI rendering
export interface TemplateConfiguration {
  id: number | string
  name: string
  description?: string
  industry: string
  version: string
  fields: TemplateField[]
  workflow?: WorkflowConfiguration
  referenceData?: Record<string, string[]>
  uiConfiguration?: Record<string, any>
  validationRules?: Record<string, any>
  workflowStages?: WorkflowStage[]
  createdAt: string
  updatedAt: string
  integrations?: Record<string, any>
  tags?: string[]
  supportedLanguages?: string[]
  complexity?: string
  estimatedSetupTime: any
  conditionalLogic: any
}

export interface TemplateField {
  id: string
  key: string
  type: string
  label: Record<string, string> // Multi-language labels
  description?: string
  required: boolean
  validation?: Record<string, any>
  options?: {
    value: string
    label: Record<string, string> // ✅ multilingual labels
  }[]
  referenceDataKey?: string
  conditional?: Record<string, any>
  uiProperties?: Record<string, any>
  showInTable?: boolean
  sortable?: boolean
  order?: number
  group?: string // For grouping fields in UI
  placeholder?: Record<string, string>
  defaultValue?: string | number | boolean
}

// Lead Capture Form Template System Types

// Lead Capture Field Types - Specific to lead generation forms
export type LeadCaptureFieldType =
  // Basic Contact Info
  | 'FULL_NAME'
  | 'FIRST_NAME'
  | 'LAST_NAME'
  | 'EMAIL'
  | 'PHONE'
  | 'COMPANY'
  | 'JOB_TITLE'

  // Lead Qualification Fields
  | 'BUDGET_RANGE'
  | 'TIMELINE'
  | 'LEAD_SOURCE'
  | 'INTERESTS'
  | 'PRIORITY_LEVEL'

  // Industry Specific Fields
  | 'PROPERTY_TYPE'
  | 'PROPERTY_LOCATION'
  | 'PROPERTY_BUDGET'
  | 'BEDROOMS'
  | 'BATHROOMS'

  // Insurance
  | 'COVERAGE_TYPE'
  | 'CURRENT_PROVIDER'
  | 'COVERAGE_AMOUNT'
  | 'CLAIM_HISTORY'

  // Ecommerce
  | 'PRODUCT_CATEGORY'
  | 'PURCHASE_INTENT'
  | 'PRICE_RANGE'

  // Standard Form Fields
  | 'TEXT'
  | 'TEXTAREA'
  | 'DROPDOWN'
  | 'MULTI_SELECT'
  | 'RADIO'
  | 'CHECKBOX'
  | 'CHECKBOX_GROUP'
  | 'DATE'
  | 'NUMBER'
  | 'URL'
  | 'FILE_UPLOAD'


// Lead Capture Form Field Definition
export interface LeadCaptureField {
  id: string
  type: LeadCaptureFieldType
  label: Record<string, string> // Multi-language labels
  placeholder?: Record<string, string> // Multi-language placeholders
  helpText?: Record<string, string> // Multi-language help text
  required: boolean
  order: number

  // Validation rules
  validation?: {
    minLength?: number
    maxLength?: number
    pattern?: string
    min?: number
    max?: number
    required?: boolean
    email?: boolean
    phone?: boolean
    url?: boolean
  }

  // Field options for dropdowns, radio, etc.
  options?: Array<{
    value: string
    label: Record<string, string>
  }>

  // Reference data integration
  referenceDataCategory?: string
  hierarchicalReferenceData?: boolean

  // Conditional logic
  conditionalLogic?: {
    dependsOn: string // Field ID this depends on
    condition: 'equals' | 'not_equals' | 'contains' | 'not_contains'
    value: string | string[]
  }

  // UI Properties
  uiProperties?: {
    width?: 'full' | 'half' | 'third' | 'quarter'
    rows?: number // For textarea
    allowMultiple?: boolean // For file upload
    acceptedFileTypes?: string[] // For file upload
    maxFileSize?: number // For file upload in MB
    showInSummary?: boolean
    cssClasses?: string
  }
}

// Lead Capture Form Layout Options
export interface LeadCaptureFormLayout {
  type: 'single_column' | 'two_column' | 'multi_step' | 'accordion'
  sections?: Array<{
    id: string
    title: Record<string, string>
    description?: Record<string, string>
    fieldIds: string[]
    collapsible?: boolean
  }>
  steps?: Array<{
    id: string
    title: Record<string, string>
    description?: Record<string, string>
    fieldIds: string[]
  }>
}

// Lead Capture Form Styling
export interface LeadCaptureFormStyling {
  theme: 'modern' | 'classic' | 'minimal' | 'custom'
  primaryColor: string
  secondaryColor: string
  backgroundColor: string
  fontFamily?: string
  borderRadius?: 'none' | 'small' | 'medium' | 'large'
  spacing?: 'compact' | 'normal' | 'relaxed'
  submitButtonText?: Record<string, string>
  submitButtonStyle?: {
    backgroundColor: string
    textColor: string
    hoverColor: string
  }
  customCss?: string
}

// Lead Capture Form Template
export interface LeadCaptureFormTemplate {
  id: number
  name: string
  description?: string
  industry: string
  category: 'lead_capture' // Distinguishes from internal templates

  // Form Configuration
  fields: LeadCaptureField[]
  layout: LeadCaptureFormLayout
  styling: LeadCaptureFormStyling

  // Form Behavior
  redirectUrl?: string
  thankYouMessage?: Record<string, string>
  emailNotifications?: {
    enabled: boolean
    recipients: string[]
    subject: Record<string, string>
    template: Record<string, string>
  }

  // Integration Settings
  webhookUrl?: string
  autoResponderEnabled?: boolean
  autoResponderTemplate?: Record<string, string>
  leadScoring?: Record<string, number>

  // Template Status and Deployment
  status: 'draft' | 'testing' | 'published' | 'archived'
  version: string
  isPublic: boolean
  createdAt: string
  updatedAt: string
  deployedAt?: string
  createdBy: number
  createdByName?: string

  // Usage Statistics
  tenantAssignments: number[]
  totalSubmissions: number
  conversionRate: number
  averageCompletionTime: number

  // A/B Testing
  variants?: Array<{
    id: string
    name: string
    trafficPercentage: number
    fields: LeadCaptureField[]
    layout: LeadCaptureFormLayout
    styling: LeadCaptureFormStyling
  }>
}

// Lead Capture Form Template Creation Request
export interface LeadCaptureFormCreateRequest {
  name: string
  description?: string
  industry: string
  fields: Omit<LeadCaptureField, 'id'>[]
  layout: LeadCaptureFormLayout
  styling: LeadCaptureFormStyling
  redirectUrl?: string
  thankYouMessage?: Record<string, string>
  emailNotifications?: {
    enabled: boolean
    recipients: string[]
    subject: Record<string, string>
    template: Record<string, string>
  }
  webhookUrl?: string
  autoResponderEnabled?: boolean
  autoResponderTemplate?: Record<string, string>
  leadScoring?: Record<string, number>
  isPublic?: boolean
}

// Lead Capture Form Template Update Request
export interface LeadCaptureFormUpdateRequest extends Partial<LeadCaptureFormCreateRequest> {
  id: number
}

// Lead Capture Form Preview
export interface LeadCaptureFormPreview {
  templateId: number
  previewUrl: string
  mobilePreviewUrl: string
  embedCode: string
  estimatedLoadTime: number
  seoMetadata: {
    title: string
    description: string
    keywords: string[]
  }
}

// Lead Capture Form Analytics
export interface LeadCaptureFormAnalytics {
  templateId: number
  dateRange: {
    startDate: string
    endDate: string
  }
  metrics: {
    totalViews: number
    totalSubmissions: number
    conversionRate: number
    averageCompletionTime: number
    abandonmentRate: number
    mobileVsDesktop: {
      mobile: { views: number, submissions: number, conversionRate: number }
      desktop: { views: number, submissions: number, conversionRate: number }
    }
  }
  fieldAnalytics: Array<{
    fieldId: string
    fieldLabel: string
    completionRate: number
    averageTimeSpent: number
    validationErrors: number
    skipRate: number
  }>
  topExitPoints: Array<{
    fieldId: string
    fieldLabel: string
    exitRate: number
  }>
  conversionFunnel: Array<{
    stepName: string
    visitors: number
    completionRate: number
    dropOffRate: number
  }>
}

// Lead Capture Form Deployment
export interface LeadCaptureFormDeployment {
  templateId: number
  tenantIds?: number[]
  deployToAll?: boolean
  customization?: {
    allowTenantStyling?: boolean
    allowFieldModification?: boolean
    allowLayoutChanges?: boolean
  }
  notes?: string
}

// Lead Capture Submission
export interface LeadCaptureSubmission {
  id: number
  templateId: number
  tenantId: number
  submissionData: Record<string, any>
  submittedAt: string
  ipAddress: string
  userAgent: string
  referrer?: string
  utm?: {
    source?: string
    medium?: string
    campaign?: string
    term?: string
    content?: string
  }
  leadScore?: number
  processed: boolean
  leadId?: number // If converted to lead in tenant system
}

// Dynamic Form template types
export interface SalutationData {
  fieldName: string;
  fieldId: number;
  fieldType: string;
}
// Re-export Lead Capture Form types from dedicated module
// export type {
//   LeadCaptureFormTemplate,
//   LeadCaptureFormCreateRequest,
//   LeadCaptureFormUpdateRequest,
//   LeadCaptureFormPreview,
//   LeadCaptureFormAnalytics,
//   LeadCaptureFormDeployment,
//   LeadCaptureField,
//   LeadCaptureFieldType,
//   LeadCaptureFormLayout,
//   LeadCaptureFormStyling,
//   LeadCaptureSubmission
// } from './lead-capture-types'

export type { Widget } from './tenant-preferences-types'
