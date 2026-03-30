/**
 * Enhanced Store Types for Multi-Tenant, Role-Based Lead Management System
 */

import { type ApiError } from '@/lib/api-client'

// User roles and permissions system
export type UserType =
  | 'SUPER_ADMIN'
  | 'PLATFORM_ADMIN'
  | 'TEMPLATE_DESIGNER'
  | 'PLATFORM_SUPPORT'
  | 'TENANT_ADMIN'
  | 'DEPARTMENT_MANAGER'
  | 'TENANT_USER'
  | 'MARKETING_TEAM'

export interface Permission {
  resource: string
  actions: string[]
  scope?: 'platform' | 'tenant' | 'department' | 'own'
  conditions?: Record<string, any>
}

export interface RoleDefinition {
  roleId: string
  roleName: string
  description: string
  userType: UserType
  permissions: Permission[]
  inheritFrom?: string[]
  isSystemRole: boolean
  tenantScoped: boolean
}

// Tenant-related types
export interface TenantContext {
  tenantId: number
  tenantKey: string
  tenantName: string
  industryType: string
  timezone: string
  language: string
  currency: string
  features: string[]
  settings: Record<string, any>
  subdomain: string
  customDomain?: string
  status: 'active' | 'suspended' | 'trial' | 'expired' | 'terminated'
  plan: 'starter' | 'professional' | 'enterprise' | 'custom'
  limits: {
    maxUsers: number
    maxLeads: number
    maxCampaigns: number
    storageGB: number
  }
  id?: any
  name?: string
}

export interface TenantUser {
  userId: number
  tenantId: number
  roleId: string
  userType: UserType
  permissions: Permission[]
  departmentId?: number
  isActive: boolean
  lastLoginAt?: string
  preferences: Record<string, any>
}

// Platform Admin types
export interface PlatformMetrics {
  totalTenants: number
  activeTenants: number
  totalUsers: number
  activeUsers: number
  totalLeads: number
  totalRevenue: number
  systemHealth: 'healthy' | 'warning' | 'critical' | 'overallScore'
  resourceUsage: {
    cpu: number
    memory: number
    storage: number
    bandwidth: number
  }
}

export interface TenantAnalytics {
  tenantId: number
  tenantName: string
  plan: string
  metrics: {
    userCount: number
    leadCount: number
    conversionRate: number
    revenue: number
    lastActivity: string
  }
  health: 'healthy' | 'warning' | 'critical'
  issues: string[]
}

// Platform Activity types
export type ActivityType = 'tenant-created' | 'tenant-suspended' | 'user-registered' | 'system-alert' | 'maintenance' | 'deployment' | 'security-event' | 'performance-alert'
export type ActivitySeverity = 'info' | 'warning' | 'error' | 'success'

export interface PlatformActivity {
  id: string
  type: ActivityType
  severity: ActivitySeverity
  title: string
  description: string
  tenantId?: string
  tenantName?: string
  userId?: string
  userName?: string
  metadata: Record<string, any>
  timestamp: Date
  resolved?: boolean
  actionUrl?: string
}

export interface ActivityStats {
  total: number
  errors: number
  warnings: number
  info: number
  success: number
}

export interface TenantHealthMetrics {
  tenantId: number
  tenantName: string
  overallHealth: 'healthy' | 'warning' | 'critical'
  metrics: {
    uptime: number
    responseTime: number
    errorRate: number
    activeUsers: number
    systemLoad: number
  }
  issues: {
    severity: ActivitySeverity
    description: string
    timestamp: Date
  }[]
  lastChecked: Date
}

// Real-time types
export interface WebSocketConnection {
  connectionId: string
  tenantId: number
  userId: number
  status: 'connecting' | 'connected' | 'disconnected' | 'reconnecting' | 'error'
  lastPingAt?: Date
  reconnectAttempts: number
  maxReconnectAttempts: number
}

export interface RealTimeEvent {
  eventId: string
  eventType: string
  tenantId: number
  userId?: number
  timestamp: Date
  data: any
  broadcast: boolean
  recipients?: number[]
}

export interface NotificationMessage {
  id: string
  tenantId: number
  userId?: number
  type: 'info' | 'success' | 'warning' | 'error' | 'lead_update' | 'system_alert'
  title: string
  message: string
  data?: any
  read: boolean
  createdAt: Date
  expiresAt?: Date
  actionUrl?: string
  actionLabel?: string
}

// Store state interfaces
export interface PlatformAdminState {
  // Platform metrics and analytics
  platformMetrics: PlatformMetrics | null
  tenantAnalytics: TenantAnalytics[]
  systemAlerts: NotificationMessage[]

  // Tenant management
  tenants: TenantContext[]
  selectedTenant: TenantContext | null
  tenantUsers: Record<number, TenantUser[]>

  // Tenant configuration
  tenantConfigurations: Record<number, TenantConfiguration>
  selectedTenantConfiguration: TenantConfiguration | null

  // Tenant lifecycle management
  lifecycleMetrics: TenantLifecycleMetrics | null
  tenantStatusHistory: Record<number, TenantStatusHistory>
  statusRules: TenantStatusRule[]
  bulkOperations: BulkStatusOperation[]
  selectedTenantImpactAnalysis: TenantImpactAnalysis | null

  // Industry template management
  industryTemplates: IndustryTemplate[]
  selectedTemplate: IndustryTemplate | null
  templatePreviews: Record<string, TemplatePreview>
  templateApplications: TemplateApplication[]
  templateComparison: TemplateComparison | null
  featuredTemplates: IndustryTemplate[]
  templateCategories: Array<{
    category: TemplateCategory
    count: number
    displayName: string
  }>

  // Template filters and search
  templateFilters: {
    category: TemplateCategory | 'all'
    complexity: TemplateComplexity | 'all'
    plan: 'all' | 'starter' | 'professional' | 'enterprise'
    features: string[]
    searchTerm: string
  }

  // Resource management
  tenantResourceAllocations: TenantResourceAllocation[]
  selectedTenantResources: TenantResourceAllocation | null
  resourceAlerts: ResourceAlert[]
  resourceOptimizations: ResourceOptimization[]
  bulkResourceOperations: BulkResourceOperation[]
  resourceCapacityPlans: ResourceCapacityPlan[]
  selectedCapacityPlan: ResourceCapacityPlan | null
  resourceMetrics: {
    totalAllocatedCPU: number
    totalAllocatedMemory: number
    totalAllocatedStorage: number
    averageUtilization: Record<ResourceType, number>
    costBreakdown: Record<ResourceType, number>
    efficiencyScore: number
  } | null

  // Enhanced alert management
  alertConfiguration: AlertConfiguration | null
  alertThresholds: AlertThreshold[]

  // Enhanced cost analysis
  costAnalysis: CostAnalysisData | null
  budgetAlerts: BudgetAlert[]

  // Emergency resource management
  emergencyOperations: EmergencyResourceOperation[]
  resourceQuarantines: ResourceQuarantine[]
  systemResourceLocks: SystemResourceLock[]
  selectedEmergencyOperation: EmergencyResourceOperation | null

  // Tenant migration management
  migrationWizards: MigrationWizard[]
  activeMigrationWizard: MigrationWizard | null
  migrationAssessments: Record<string, MigrationAssessment>
  migrationExecutions: Record<string, MigrationExecution>
  migrationValidations: Record<string, MigrationValidation>
  availableDataSources: DataSelectionItem[]
  migrationTemplates: Array<{
    id: string
    name: string
    migrationType: MigrationType
    description: string
    defaultConfig: Partial<MigrationConfiguration>
  }>

  // Platform activity management
  recentActivities: PlatformActivity[]
  activityStats: ActivityStats | null
  tenantHealthMetrics: Record<number, TenantHealthMetrics>

  // System health monitoring
  systemResources: SystemResource | null
  resourceRecommendations: ResourceRecommendation[] | null
  systemMetrics: SystemMetrics | null
  systemHealth: SystemHealthData
  systemServices: any[] | null  
  cleanupOperations: Record<string, any[]>
  platformStats: PlatformStats | null

  // Global analytics and reporting
  globalAnalytics: GlobalAnalytics[] | null
  tenantComparisonsData: TenantComparison[] | null

  // Loading states
  metricsLoading: boolean
  tenantsLoading: boolean
  configurationLoading: boolean
  lifecycleLoading: boolean
  bulkOperationLoading: boolean
  templatesLoading: boolean
  resourcesLoading: boolean
  resourceOptimizationLoading: boolean
  templatePreviewLoading: boolean
  templateApplicationLoading: boolean
  alertConfigurationLoading: boolean
  costAnalysisLoading: boolean
  emergencyOperationLoading: boolean
  migrationLoading: boolean
  migrationAssessmentLoading: boolean
  migrationExecutionLoading: boolean
  migrationValidationLoading: boolean
  activitiesLoading: boolean
  tenantHealthLoading: boolean

  // Error handling
  error: string | null
}
export interface SystemHealthData {
  overallScore: number;
  trend: 'up' | 'down' | 'stable';
  trendValue: number;
  status: 'healthy' | 'warning' | 'critical';
  databasePerformance?: number;
  avgResponseTime?: number;
  criticalIssues?: number;
}

export interface MultiTenantState {
  // Current tenant context
  currentTenant: TenantContext | null
  tenantSwitchHistory: TenantContext[]

  // Tenant-scoped data cache
  tenantCache: Record<number, {
    leads: any[]
    users: TenantUser[]
    campaigns: any[]
    lastUpdated: Date
    expiresAt: Date
  }>

  // Tenant configuration
  tenantConfig: Record<string, any>
  fieldSchemas: Record<string, any>
  workflowStages: string[]

  // Data isolation tracking
  isolationContext: {
    tenantId: number
    userId: number
    sessionId: string
    dataScope: string[]
  } | null

  // Loading and error states
  tenantLoading: boolean
  switchingTenant: boolean
  error: ApiError | null
}

export interface RolePermissionState {
  // Current user roles and permissions
  userRoles: RoleDefinition[]
  effectivePermissions: Permission[]
  permissionCache: Record<string, boolean>

  // UI state based on permissions
  allowedRoutes: string[]
  hiddenComponents: string[]
  disabledFeatures: string[]
  conditionalAccess: Record<string, boolean>

  // Role-based navigation
  navigationItems: Array<{
    id: string
    label: string
    path: string
    icon: string
    visible: boolean
    enabled: boolean
    children?: Array<{
      id: string
      label: string
      path: string
      visible: boolean
      enabled: boolean
    }>
  }>

  // Permission checking
  lastPermissionCheck: Date | null
  permissionRefreshInterval: number

  // Loading and error states
  permissionsLoading: boolean
  error: string | null
}

export interface RealTimeState {
  // WebSocket connections
  connections: Record<number, WebSocketConnection> // keyed by tenantId
  globalConnection: WebSocketConnection | null

  // Real-time data
  liveUpdates: RealTimeEvent[]
  notifications: NotificationMessage[]
  onlineUsers: Record<number, number[]> // tenantId -> userIds

  // Connection management
  autoReconnect: boolean
  heartbeatInterval: number
  lastHeartbeat: Date | null

  // Event handlers
  eventSubscriptions: Record<string, Array<(event: RealTimeEvent) => void>>

  // Loading and error states
  connecting: boolean
  connectionError: string | null
}

// Enhanced store action interfaces
export interface PlatformAdminActions {
  // Platform operations
  fetchPlatformMetrics: () => Promise<void>
  fetchTenantAnalytics: () => Promise<void>
  refreshSystemAlerts: () => Promise<void>
  
  // Platform activity management
  fetchRecentActivities: () => Promise<void>
  fetchTenantHealth: (tenantId?: number) => Promise<void>
  
  // System health monitoring
  fetchSystemResources: () => Promise<void>
  fetchSystemOverview: () => Promise<void>
  
  // Global analytics and reporting
  fetchGlobalAnalytics: () => Promise<void>
  
  // Migration validation
  generateValidationReport: (validationId: string, options?: {
    includeDetails?: boolean
    includeMetrics?: boolean
    includeRecommendations?: boolean
    format?: 'json' | 'pdf' | 'comprehensive'
  }) => Promise<Blob>
  
  // Computed properties
  isLoading: boolean

  // Tenant management
  fetchAllTenants: () => Promise<void>
  selectTenant: (tenant: TenantContext) => void
  fetchTenantUsers: (tenantId: number) => Promise<void>

  // Tenant operations
  createTenant: (tenantData: Partial<TenantContext>) => Promise<TenantContext>
  updateTenant: (tenantId: number, updates: Partial<TenantContext>) => Promise<void>
  suspendTenant: (tenantId: number, reason: string) => Promise<void>
  activateTenant: (tenantId: number) => Promise<void>
  deleteTenant: (tenantId: number) => Promise<void>
  assignTemplate: (tenantId: number, templateId: number) => Promise<TenantContext>

  // Tenant configuration management
  fetchTenantConfiguration: (tenantId: number) => Promise<void>
  updateTenantConfiguration: (tenantId: number, configuration: Partial<TenantConfiguration>) => Promise<void>
  resetTenantConfiguration: (tenantId: number) => Promise<void>
  exportTenantConfiguration: (tenantId: number) => Promise<Blob>
  importTenantConfiguration: (tenantId: number, configFile: File) => Promise<void>

  // Tenant lifecycle management
  fetchLifecycleMetrics: () => Promise<void>
  fetchTenantStatusHistory: (tenantId: number) => Promise<void>
  updateTenantStatus: (tenantId: number, status: TenantLifecycleStatus, reason?: string) => Promise<void>
  createBulkStatusOperation: (tenantIds: number[], targetStatus: TenantLifecycleStatus, reason: string, scheduledAt?: string) => Promise<BulkStatusOperation>
  monitorBulkOperation: (operationId: string) => Promise<void>
  cancelBulkOperation: (operationId: string) => Promise<void>
  analyzeTenantImpact: (tenantId: number, targetStatus: TenantLifecycleStatus) => Promise<void>

  // Status rules management
  fetchStatusRules: () => Promise<void>
  createStatusRule: (rule: Omit<TenantStatusRule, 'ruleId' | 'createdAt' | 'executionCount'>) => Promise<TenantStatusRule>
  updateStatusRule: (ruleId: string, updates: Partial<TenantStatusRule>) => Promise<void>
  deleteStatusRule: (ruleId: string) => Promise<void>
  toggleStatusRule: (ruleId: string, isActive: boolean) => Promise<void>
  executeStatusRule: (ruleId: string) => Promise<void>

  // Industry template management
  fetchIndustryTemplates: () => Promise<void>
  fetchTemplatesByCategory: (category: TemplateCategory) => Promise<void>
  searchTemplates: (query: string) => Promise<void>
  selectTemplate: (template: IndustryTemplate) => void

  // Template preview and comparison
  fetchTemplatePreview: (templateId: string) => Promise<void>
  compareTemplates: (templateIds: string[]) => Promise<void>
  clearTemplateComparison: () => void

  // Template application
  applyTemplateToTenant: (tenantId: number, templateId: string, customizations: Record<string, any>) => Promise<TemplateApplication>
  monitorTemplateApplication: (applicationId: string) => Promise<void>
  rollbackTemplateApplication: (applicationId: string) => Promise<void>

  // Template management
  createCustomTemplate: (templateData: Omit<IndustryTemplate, 'templateId' | 'createdAt' | 'updatedAt'>) => Promise<IndustryTemplate>
  updateTemplate: (templateId: string, updates: Partial<IndustryTemplate>) => Promise<void>
  publishTemplate: (templateId: string) => Promise<void>
  deprecateTemplate: (templateId: string, reason: string) => Promise<void>
  deleteTemplate: (templateId: string) => Promise<void>

  // Template filters and search
  setTemplateFilters: (filters: Partial<PlatformAdminState['templateFilters']>) => void
  clearTemplateFilters: () => void

  // Featured templates
  fetchFeaturedTemplates: () => Promise<void>
  setFeaturedTemplate: (templateId: string, featured: boolean) => Promise<void>

  // Template categories
  fetchTemplateCategories: () => Promise<void>

  // Resource management
  fetchTenantResourceAllocations: () => Promise<void>
  fetchTenantResources: (tenantId: number) => Promise<void>
  selectTenantResources: (allocation: TenantResourceAllocation) => void
  updateResourceAllocation: (tenantId: number, resourceType: ResourceType, allocation: Partial<ResourceMetric>) => Promise<void>
  bulkUpdateResourceAllocations: (updates: Array<{ tenantId: number; resourceType: ResourceType; allocation: Partial<ResourceMetric> }>) => Promise<void>

  // Resource monitoring
  fetchResourceMetrics: () => Promise<void>
  fetchResourceAlerts: () => Promise<void>
  acknowledgeResourceAlert: (alertId: string) => Promise<void>
  resolveResourceAlert: (alertId: string) => Promise<void>
  createResourceAlert: (alert: Omit<ResourceAlert, 'alertId' | 'createdAt'>) => Promise<ResourceAlert>

  // Resource optimization
  fetchResourceOptimizations: () => Promise<void>
  generateResourceOptimizations: (tenantIds?: number[]) => Promise<void>
  applyResourceOptimization: (optimization: ResourceOptimization) => Promise<void>
  dismissResourceOptimization: (optimizationId: string) => Promise<void>

  // Bulk resource operations
  fetchBulkResourceOperations: () => Promise<void>
  createBulkResourceOperation: (operation: Omit<BulkResourceOperation, 'operationId' | 'status' | 'progress' | 'createdBy'>) => Promise<BulkResourceOperation>
  monitorBulkResourceOperation: (operationId: string) => Promise<void>
  cancelBulkResourceOperation: (operationId: string) => Promise<void>

  // Capacity planning
  fetchResourceCapacityPlans: () => Promise<void>
  createCapacityPlan: (plan: Omit<ResourceCapacityPlan, 'planId' | 'createdAt' | 'updatedAt'>) => Promise<ResourceCapacityPlan>
  updateCapacityPlan: (planId: string, updates: Partial<ResourceCapacityPlan>) => Promise<void>
  selectCapacityPlan: (plan: ResourceCapacityPlan) => void
  deleteCapacityPlan: (planId: string) => Promise<void>
  generateCapacityReport: (planId: string) => Promise<Blob>

  // Auto-scaling management
  configureAutoScaling: (tenantId: number, resourceType: ResourceType, config: TenantResourceAllocation['autoScaling']) => Promise<void>
  enableAutoScaling: (tenantId: number, resourceType: ResourceType) => Promise<void>
  disableAutoScaling: (tenantId: number, resourceType: ResourceType) => Promise<void>

  // Cost management
  fetchResourceCosts: (tenantId?: number, timeframe?: string) => Promise<void>
  generateCostReport: (tenantIds: number[], timeframe: string) => Promise<Blob>

  // Performance monitoring
  fetchPerformanceMetrics: (tenantId: number, resourceType?: ResourceType) => Promise<void>

  // Emergency resource management
  emergencyResourceReallocation: (fromTenantId: number, toTenantId: number, resourceType: ResourceType, amount: number, reason: string) => Promise<void>

  // Enhanced alert management
  fetchAlertConfiguration: () => Promise<void>
  updateAlertConfiguration: (configuration: Partial<AlertConfiguration>) => Promise<void>
  createAlertThreshold: (threshold: Omit<AlertThreshold, 'id' | 'lastTriggered'>) => Promise<AlertThreshold>
  updateAlertThreshold: (thresholdId: string, updates: Partial<AlertThreshold>) => Promise<void>
  deleteAlertThreshold: (thresholdId: string) => Promise<void>
  testAlertThreshold: (thresholdId: string) => Promise<void>
  bulkUpdateAlertThresholds: (updates: Array<{ id: string; updates: Partial<AlertThreshold> }>) => Promise<void>

  // Enhanced cost analysis
  fetchCostAnalysis: (tenantId?: number, timeframe?: string) => Promise<void>
  generateCostAnalysisReport: (tenantIds: number[], timeframe: string, includeProjections: boolean) => Promise<Blob>
  createBudgetAlert: (alert: Omit<BudgetAlert, 'id' | 'isTriggered' | 'alertsSent'>) => Promise<BudgetAlert>
  updateBudgetAlert: (alertId: string, updates: Partial<BudgetAlert>) => Promise<void>
  deleteBudgetAlert: (alertId: string) => Promise<void>
  fetchBudgetAlerts: () => Promise<void>

  // Emergency resource management  
  createEmergencyOperation: (operation: Omit<EmergencyResourceOperation, 'operationId' | 'status' | 'auditTrail' | 'createdAt' | 'createdBy'>) => Promise<EmergencyResourceOperation>
  approveEmergencyOperation: (operationId: string, comment?: string) => Promise<void>
  rejectEmergencyOperation: (operationId: string, reason: string) => Promise<void>
  executeEmergencyOperation: (operationId: string) => Promise<void>
  cancelEmergencyOperation: (operationId: string, reason: string) => Promise<void>
  monitorEmergencyOperation: (operationId: string) => Promise<void>
  fetchEmergencyOperations: () => Promise<void>

  // Resource quarantine management
  createResourceQuarantine: (quarantine: Omit<ResourceQuarantine, 'quarantineId' | 'status' | 'createdBy'>) => Promise<ResourceQuarantine>
  updateResourceQuarantine: (quarantineId: string, updates: Partial<ResourceQuarantine>) => Promise<void>
  liftResourceQuarantine: (quarantineId: string, reason: string) => Promise<void>
  fetchResourceQuarantines: () => Promise<void>

  // System resource lock management
  createSystemResourceLock: (lock: Omit<SystemResourceLock, 'lockId' | 'status' | 'actualStart' | 'actualEnd' | 'createdBy'>) => Promise<SystemResourceLock>
  updateSystemResourceLock: (lockId: string, updates: Partial<SystemResourceLock>) => Promise<void>
  activateSystemResourceLock: (lockId: string) => Promise<void>
  deactivateSystemResourceLock: (lockId: string) => Promise<void>
  fetchSystemResourceLocks: () => Promise<void>

  // Tenant migration management
  createMigrationWizard: (tenantId: number, migrationType: MigrationType) => Promise<MigrationWizard>
  updateMigrationWizard: (wizardId: string, stepData: Partial<MigrationWizard['stepData']>) => Promise<void>
  deleteMigrationWizard: (wizardId: string) => Promise<void>
  fetchMigrationWizards: () => Promise<void>
  setActiveMigrationWizard: (wizard: MigrationWizard) => void

  // Migration assessment
  startMigrationAssessment: (wizardId: string, config: { migrationType: MigrationType, sourceTenant: number, targetConfig: MigrationTarget }) => Promise<MigrationAssessment>
  monitorMigrationAssessment: (assessmentId: string) => Promise<void>
  retryAssessmentCheck: (assessmentId: string, checkId: string) => Promise<void>

  // Data source management
  fetchAvailableDataSources: (tenantId: number) => Promise<void>
  updateDataSelection: (wizardId: string, selection: DataSelectionItem[]) => Promise<void>

  // Migration configuration
  saveMigrationConfiguration: (wizardId: string, configuration: Omit<MigrationConfiguration, 'configId' | 'createdAt' | 'updatedAt' | 'createdBy'>) => Promise<MigrationConfiguration>
  validateMigrationConfiguration: (configId: string) => Promise<{ valid: boolean, issues: string[] }>

  // Migration execution
  startMigrationExecution: (configId: string) => Promise<MigrationExecution>
  monitorMigrationExecution: (executionId: string) => Promise<void>
  pauseMigrationExecution: (executionId: string) => Promise<void>
  resumeMigrationExecution: (executionId: string) => Promise<void>
  cancelMigrationExecution: (executionId: string) => Promise<void>
  rollbackMigrationExecution: (executionId: string) => Promise<void>

  // Migration validation
  startMigrationValidation: (executionId: string) => Promise<MigrationValidation>
  monitorMigrationValidation: (validationId: string) => Promise<void>
  retryValidationTest: (validationId: string, testId: string) => Promise<void>

  // Migration templates
  fetchMigrationTemplates: () => Promise<void>
  createMigrationTemplate: (template: { name: string, migrationType: MigrationType, description: string, defaultConfig: Partial<MigrationConfiguration> }) => Promise<void>

  // Migration reporting
  generateMigrationReport: (executionId: string) => Promise<Blob>
  exportMigrationAudit: (wizardId: string) => Promise<Blob>

  // Migration completion and cleanup
  startCleanupProcess: (wizardId: string, cleanupConfig?: any) => Promise<void>
  monitorCleanupProgress: (wizardId: string) => Promise<void>
  generateMigrationSummary: (wizardId: string) => Promise<string | any>

  // System health monitoring (missing properties)
  systemServices: any[] | null
  fetchSystemHealth: () => Promise<void>
  cleanupOperations: Record<string, any[]>

  // Security management
  loadSecurityAuditLogs: (tenantId: number, page?: number, size?: number, filters?: {
    category?: string
    severity?: string
    searchTerm?: string
  }) => Promise<any[]>
  loadSecurityEvents: (tenantId: number, page?: number, size?: number, filters?: {
    status?: string
    severity?: string
    searchTerm?: string
  }) => Promise<any[]>
  loadComplianceReport: (tenantId: number, regulation?: string) => Promise<any>
  loadUserSessions: (tenantId: number, page?: number, size?: number, filters?: {
    status?: string
    suspicious?: string
    searchTerm?: string
  }) => Promise<any[]>
  loadSecurityMetrics: (tenantId: number) => Promise<any>
  updateSecurityEventStatus: (eventId: string, status: string) => Promise<void>
  revokeUserSession: (sessionId: string, reason: string) => Promise<void>
  exportSecurityData: (tenantId: number, type: 'audit_logs' | 'security_events' | 'compliance' | 'user_sessions', format?: 'csv' | 'pdf') => Promise<Blob>

  // Error handling
  clearError: () => void

  // Quick actions for platform-wide operations
  executeQuickAction: (action: string, payload?: any) => Promise<void>
  executeTenantQuickAction: (tenantId: number, action: string, payload?: any) => Promise<void>
}

export interface MultiTenantActions {
  // Tenant context management
  setCurrentTenant: (tenant: TenantContext) => void
  switchTenant: (tenantId: number) => Promise<void>
  refreshTenantContext: () => Promise<void>
  createTenant: (tenantData: Partial<TenantContext>) => Promise<TenantContext>

  // Data isolation
  ensureDataIsolation: (tenantId: number) => void
  clearTenantCache: (tenantId?: number) => void
  validateTenantAccess: (tenantId: number, userId: number) => boolean

  // Configuration management
  loadTenantConfig: () => Promise<void>
  updateTenantConfig: (updates: Record<string, any>) => Promise<void>
  loadFieldSchemas: () => Promise<void>

  // Cache management
  getCachedData: <T>(tenantId: number, dataType: string) => T[]
  setCachedData: <T>(tenantId: number, dataType: string, data: T[]) => void
  invalidateCache: (tenantId: number) => void

  // Error handling
  clearError: () => void
}

export interface RolePermissionActions {
  // Permission management
  loadUserPermissions: (userId: number) => Promise<void>
  checkPermission: (resource: string, action: string, context?: any) => boolean
  refreshPermissions: () => Promise<void>

  // UI state management
  updateAllowedRoutes: () => void
  updateNavigationItems: () => void
  checkComponentPermission: (componentId: string) => boolean
  checkFeaturePermission: (featureId: string) => boolean

  // Role-based filtering
  filterDataByPermissions: <T>(data: T[], resourceType: string) => T[]
  applyPermissionContext: (context: Record<string, any>) => void

  // Simplified permission checks for navigation
  hasPermission: (permission: string) => boolean
  hasAnyPermission: (permissions: string[]) => boolean
  hasUserType: (userType: UserType) => boolean

  // Cache management
  clearPermissionCache: () => void

  // Error handling
  clearError: () => void
}

export interface RealTimeActions {
  // Connection management
  connectToTenant: (tenantId: number) => Promise<void>
  connectGlobal: () => Promise<void>
  disconnect: (tenantId?: number) => void
  disconnectAll: () => void

  // Event management
  subscribeToEvent: (eventType: string, handler: (event: RealTimeEvent) => void) => string
  unsubscribeFromEvent: (eventType: string, subscriptionId: string) => void
  emitEvent: (event: Omit<RealTimeEvent, 'eventId' | 'timestamp'>) => void

  // Notification management
  markNotificationAsRead: (notificationId: string) => void
  clearNotifications: (tenantId?: number) => void
  addNotification: (notification: Omit<NotificationMessage, 'id' | 'createdAt'>) => void

  // User presence
  updateUserPresence: (userId: number, status: 'online' | 'away' | 'offline') => void
  getUserPresence: (tenantId: number) => number[]

  // Heartbeat management
  startHeartbeat: () => void
  stopHeartbeat: () => void

  // Error handling
  clearConnectionError: () => void

  // Quick actions for platform-wide operations
  // executeQuickAction: (action: string, payload?: any) => Promise<void>
  // executeTenantQuickAction: (tenantId: number, action: string, payload?: any) => Promise<void>
}

// Complete store interfaces
export interface PlatformAdminStore extends PlatformAdminState, PlatformAdminActions { }
export interface MultiTenantStore extends MultiTenantState, MultiTenantActions { }
export interface RolePermissionStore extends RolePermissionState, RolePermissionActions { }
export interface RealTimeStore extends RealTimeState, RealTimeActions { }

// Store communication types
export interface StoreEvent {
  type: string
  payload: any
  source: string
  timestamp: Date
}

export interface StoreSubscription {
  id: string
  eventType: string
  callback: (event: StoreEvent) => void
}

// Tenant Configuration Types
export interface TenantGeneralSettings {
  tenantName: string
  description?: string
  contactEmail: string
  contactPhone?: string
  address?: {
    street: string
    city: string
    state: string
    postalCode: string
    country: string
  }
  businessHours?: {
    timezone: string
    workingDays: string[]
    startTime: string
    endTime: string
  }
}

export interface TenantFeatureToggles {
  leadManagement: boolean
  campaignManagement: boolean
  analytics: boolean
  automation: boolean
  apiAccess: boolean
  customFields: boolean
  bulkOperations: boolean
  exportFunctionality: boolean
  integrations: boolean
  multiLanguage: boolean
}

export interface TenantBusinessRules {
  leadValidationRules: {
    requireEmail: boolean
    requirePhone: boolean
    requireCompany: boolean
    customValidations: Array<{
      field: string
      rule: string
      message: string
    }>
  }
  workflowRules: {
    autoAssignment: boolean
    escalationRules: Array<{
      condition: string
      action: string
      timeLimit: number
    }>
    statusTransitions: Array<{
      from: string
      to: string
      requiredRole?: string
    }>
  }
  dataRetention: {
    leadRetentionDays: number
    activityLogRetentionDays: number
    exportRetentionDays: number
  }
}

export interface TenantAPIConfiguration {
  rateLimits: {
    requestsPerMinute: number
    requestsPerHour: number
    requestsPerDay: number
  }
  webhooks: Array<{
    id: string
    name: string
    url: string
    events: string[]
    isActive: boolean
    secret?: string
  }>
  apiKeys: Array<{
    id: string
    name: string
    key: string
    permissions: string[]
    expiresAt?: string
    isActive: boolean
  }>
}

export interface TenantNotificationSettings {
  emailTemplates: Array<{
    id: string
    name: string
    subject: string
    body: string
    variables: string[]
    isActive: boolean
  }>
  alertSettings: {
    leadThresholds: {
      dailyLimit: number
      weeklyLimit: number
      enableAlerts: boolean
    }
    systemAlerts: {
      enableSystemHealth: boolean
      enableSecurityAlerts: boolean
      enableUsageAlerts: boolean
    }
    notificationChannels: {
      email: boolean
      inApp: boolean
      webhook: boolean
    }
  }
}

export interface TenantSecurityPolicies {
  passwordPolicy: {
    minLength: number
    requireUppercase: boolean
    requireLowercase: boolean
    requireNumbers: boolean
    requireSpecialChars: boolean
    preventReuse: number
    expiryDays?: number
  }
  sessionPolicy: {
    sessionTimeoutMinutes: number
    maxConcurrentSessions: number
    requireReauthentication: boolean
    logoutOnInactivity: boolean
  }
  accessControl: {
    enableTwoFactor: boolean
    allowedIpRanges: string[]
    blockSuspiciousActivity: boolean
    auditLogging: boolean
  }
}

export interface TenantConfiguration {
  tenantId: number
  generalSettings: TenantGeneralSettings
  featureToggles: TenantFeatureToggles
  businessRules: TenantBusinessRules
  apiConfiguration: TenantAPIConfiguration
  notificationSettings: TenantNotificationSettings
  securityPolicies: TenantSecurityPolicies
  lastUpdatedAt: string
  updatedBy: string
}

// Tenant Lifecycle Management Types
export type TenantLifecycleStatus = 'trial' | 'active' | 'suspended' | 'expired' | 'terminated' | 'migrating'

export interface TenantStatusTransition {
  transitionId: string
  fromStatus: TenantLifecycleStatus
  toStatus: TenantLifecycleStatus
  triggeredBy: 'manual' | 'automatic' | 'scheduled'
  triggeredByUserId?: number
  reason?: string
  scheduledAt?: string
  executedAt: string
  metadata?: Record<string, any>
}

export interface TenantStatusHistory {
  tenantId: number
  transitions: TenantStatusTransition[]
  totalTransitions: number
  lastStatusChange: string
  averageStatusDuration: Record<TenantLifecycleStatus, number>
}

export interface TenantStatusRule {
  ruleId: string
  name: string
  description: string
  isActive: boolean
  conditions: {
    field: string
    operator: 'equals' | 'greater_than' | 'less_than' | 'contains' | 'in_range' | 'date_before' | 'date_after'
    value: any
    logicalOperator?: 'AND' | 'OR'
  }[]
  actions: {
    type: 'change_status' | 'send_notification' | 'create_task' | 'webhook'
    parameters: Record<string, any>
  }[]
  schedule?: {
    type: 'immediate' | 'delayed' | 'recurring'
    delay?: number // minutes
    cron?: string
  }
  priority: number
  createdBy: string
  createdAt: string
  lastExecuted?: string
  executionCount: number
  targetStatus: TenantLifecycleStatus
  scheduleType?: string
  scheduleValue?: string
  requiresApproval?: boolean
  notifyBeforeExecution?: boolean
}

export interface BulkStatusOperation {
  operationId: string
  tenantIds: number[]
  targetStatus: TenantLifecycleStatus
  reason: string
  scheduledAt?: string
  progress: {
    total: number
    completed: number
    failed: number
    errors: Array<{
      tenantId: number
      error: string
    }>
  }
  status: 'pending' | 'in_progress' | 'completed' | 'failed' | 'cancelled'
  startedAt?: string
  completedAt?: string
  estimatedDuration?: number
}

export interface TenantImpactAnalysis {
  tenantId: number
  currentStatus: TenantLifecycleStatus
  targetStatus: TenantLifecycleStatus
  impact: {
    riskLevel: 'low' | 'medium' | 'high' | 'critical'
    affectedServices: string[]
    dataRetentionImpact: boolean
    userAccessImpact: boolean
    billingImpact: boolean
    integrationImpact: string[]
    businessImpact: {
      revenueImpact: number
      usersAffected: number
      costSavings: number
    }
  }
  dependencies: {
    dependentTenants: number[]
    sharedResources: string[]
    criticalIntegrations: string[]
  }
  recommendations: string[]
  estimatedDowntime?: number // minutes
  rollbackPlan?: string
}

export interface TenantLifecycleMetrics {
  statusDistribution: Record<TenantLifecycleStatus, number>
  transitionsToday: number
  transitionsThisWeek: number
  transitionsThisMonth: number
  averageLifecycleDuration: number
  churnRate: number
  conversionRate: number // trial to active
  automatedTransitions: number
  manualTransitions: number
  failedTransitions: number
  topTransitionReasons: Array<{
    reason: string
    count: number
  }>
}

// Industry Template Management Types
export type TemplateComplexity = 'simple' | 'moderate' | 'complex' | 'enterprise'
export type TemplateCategory = 'real_estate' | 'healthcare' | 'finance' | 'ecommerce' | 'saas' | 'education' | 'manufacturing' | 'consulting' | 'nonprofit' | 'government' | 'custom'
export type TemplateStatus = 'draft' | 'published' | 'deprecated' | 'archived'

export interface TemplateField {
  id: string
  name: string
  type: string
  required: boolean
  validation?: Record<string, any>
  i18nKey?: string
  industrySpecific?: boolean
  options?: Array<{
    value: string
    label: string
    i18nKey?: string
  }>
}

export interface TemplateWorkflowStage {
  id: string
  name: string
  description: string
  order: number
  color: string
  isClosedWon?: boolean
  isClosedLost?: boolean
}

export interface TemplateConfiguration {
  fields: TemplateField[]
  workflowStages: TemplateWorkflowStage[]
  automationRules: Array<{
    id: string
    name: string
    trigger: string
    action: string
    configuration: Record<string, any>
  }>
  reportingDashboards: Array<{
    id: string
    name: string
    widgets: string[]
    layout: Record<string, any>
  }>
  integrations: Array<{
    id: string
    name: string
    type: string
    configuration: Record<string, any>
  }>
}

export interface IndustryTemplate {
  templateId: string
  templateName: string
  templateDescription: string
  category: TemplateCategory
  industryType: string
  subIndustries: string[]
  id: string // Unique identifier for the template

  // Template metadata
  version: string
  status: TemplateStatus
  complexity: TemplateComplexity
  estimatedSetupTime: number // minutes
  popularity: number // 1-5
  usageCount: number
  rating: number // 1-5

  // Template assets
  previewImage?: string
  screenshots: string[]
  demoUrl?: string
  documentation?: string

  // Template configuration
  configuration: TemplateConfiguration

  // Feature highlights
  features: Array<{
    id: string
    name: string
    description: string
    included: boolean
    isPremium?: boolean
  }>

  // Requirements and compatibility
  requirements: {
    minimumPlan: 'starter' | 'professional' | 'enterprise'
    requiredFeatures: string[]
    optionalFeatures: string[]
    dependencies: string[]
  }

  // Template customization options
  customizationOptions: Array<{
    id: string
    name: string
    type: 'text' | 'select' | 'multiselect' | 'boolean' | 'color' | 'number'
    options?: string[]
    defaultValue?: any
    required: boolean
  }>

  // Metadata
  createdBy: string
  createdAt: string
  updatedBy: string
  updatedAt: string
  publishedAt?: string
  tags: string[]
}

export interface TemplatePreview {
  templateId: string
  sampleData: {
    leads: any[]
    fields: TemplateField[]
    workflowStages: TemplateWorkflowStage[]
    dashboardConfig: Record<string, any>
  }
  previewConfig: {
    showSampleData: boolean
    highlightFeatures: string[]
    customizations: Record<string, any>
  }
}

export interface TemplateApplication {
  applicationId: string
  tenantId: number
  templateId: string
  templateName: string
  customizations: Record<string, any>
  status: 'pending' | 'applying' | 'completed' | 'failed' | 'rolled_back'
  progress: {
    totalSteps: number
    completedSteps: number
    currentStep: string
    errors: Array<{
      step: string
      error: string
      timestamp: string
    }>
  }
  appliedAt?: string
  completedAt?: string
  appliedBy: string
}

export interface TemplateComparison {
  templates: IndustryTemplate[]
  features: Array<{
    id: string
    name: string
    category: string
    templateSupport: Record<string, boolean | 'partial'>
  }>
  recommendations: Array<{
    templateId: string
    score: number
    reasons: string[]
  }>
}

// Resource Management Types
export type ResourceType = 'cpu' | 'memory' | 'storage' | 'network' | 'database'

export interface ResourceMetric {
  type: ResourceType
  name: string
  current: number
  allocated: number
  limit?: number
  unit: string
  historical: Array<{
    timestamp: string
    value: number
    allocated: number
  }>
  trend: {
    direction: 'increasing' | 'decreasing' | 'stable'
    percentage: number
    period: string
  }
  efficiency: number
  recommendations: string[]
}

export interface TenantResourceAllocation {
  tenantId: number
  tenantName: string
  plan: string
  status: 'active' | 'suspended' | 'trial' | 'expired'
  resources: {
    cpu: ResourceMetric
    memory: ResourceMetric
    storage: ResourceMetric
    network: ResourceMetric
    database: ResourceMetric
  }
  costs: {
    total: number
    breakdown: Record<ResourceType, number>
    currency: string
    period: 'hourly' | 'daily' | 'monthly'
  }
  limits: {
    cpu: { cores: number; percentage: number }
    memory: { gb: number; percentage: number }
    storage: { gb: number; percentage: number }
    network: { mbps: number; monthlyGB: number }
    database: { connections: number; sizeMB: number }
  }
  performance: {
    responseTime: number
    throughput: number
    availability: number
    errorRate: number
  }
  autoScaling: {
    enabled: boolean
    minThreshold: number
    maxThreshold: number
    scaleUpPolicy: string
    scaleDownPolicy: string
    cooldownPeriod: number
  }
  lastUpdated: string
}

export interface ResourceAlert {
  alertId: string
  tenantId: number
  tenantName: string
  resourceType: ResourceType
  severity: 'low' | 'medium' | 'high' | 'critical'
  title: string
  message: string
  threshold: number
  currentValue: number
  status: 'active' | 'acknowledged' | 'resolved'
  createdAt: string
  acknowledgedAt?: string
  resolvedAt?: string
  acknowledgedBy?: string
  resolvedBy?: string
  recommendations: string[]
}

// Enhanced Alert Configuration Types
export interface AlertThreshold {
  id: string
  resourceType: ResourceType
  tenantId?: number // null for global thresholds
  metric: 'utilization' | 'efficiency' | 'cost' | 'performance'
  warningThreshold: number
  criticalThreshold: number
  comparisonOperator: 'greater_than' | 'less_than' | 'equals'
  enabled: boolean
  notificationChannels: AlertNotificationChannel[]
  escalationRules?: AlertEscalationRule[]
  cooldownPeriod: number // minutes
  lastTriggered?: string
}

export interface AlertNotificationChannel {
  type: 'email' | 'webhook' | 'sms' | 'in_app' | 'slack'
  enabled: boolean
  configuration: Record<string, any>
  recipients: string[]
}

export interface AlertEscalationRule {
  id: string
  level: number
  delayMinutes: number
  conditions: Array<{
    field: string
    operator: 'equals' | 'greater_than' | 'less_than'
    value: any
  }>
  actions: Array<{
    type: 'notification' | 'auto_scale' | 'emergency_reallocate' | 'create_ticket'
    parameters: Record<string, any>
  }>
}

export interface AlertConfiguration {
  globalSettings: {
    enabled: boolean
    defaultCooldownPeriod: number
    maxAlertsPerHour: number
    autoAcknowledgeResolved: boolean
    retentionDays: number
  }
  thresholds: AlertThreshold[]
  notificationChannels: AlertNotificationChannel[]
  escalationPolicies: AlertEscalationRule[]
}

// Enhanced Cost Analysis Types
export interface CostAnalysisData {
  tenantId?: number // null for global analysis
  timeframe: {
    start: string
    end: string
    granularity: 'hour' | 'day' | 'week' | 'month'
  }
  totalCost: number
  previousPeriodCost: number
  costChange: {
    amount: number
    percentage: number
    trend: 'increasing' | 'decreasing' | 'stable'
  }
  breakdown: {
    byResource: Record<ResourceType, {
      current: number
      previous: number
      change: number
      percentage: number
    }>
    byTenant: Array<{
      tenantId: number
      tenantName: string
      cost: number
      percentage: number
      change: number
    }>
    byTimeSegment: Array<{
      timestamp: string
      totalCost: number
      breakdown: Record<ResourceType, number>
    }>
  }
  projectedCosts: {
    nextMonth: number
    nextQuarter: number
    nextYear: number
    confidence: 'low' | 'medium' | 'high'
    factors: string[]
  }
  optimization: {
    potentialSavings: number
    recommendations: Array<{
      id: string
      type: 'underutilized' | 'overprovisioned' | 'inefficient_allocation'
      resourceType: ResourceType
      tenantId?: number
      description: string
      potentialSaving: number
      effort: 'low' | 'medium' | 'high'
      riskLevel: 'low' | 'medium' | 'high'
      actionRequired: string
    }>
  }
  budgetComparison?: {
    budgetAmount: number
    actualSpend: number
    variance: number
    forecastAccuracy: number
    alertThreshold: number
  }
}

export interface BudgetAlert {
  id: string
  tenantId?: number
  name: string
  budgetAmount: number
  currentSpend: number
  thresholdPercentage: number
  isTriggered: boolean
  alertsSent: number
  lastAlertSent?: string
  timeframe: 'monthly' | 'quarterly' | 'yearly'
  recipients: string[]
  isActive: boolean
}

// Emergency Resource Management Types  
export interface EmergencyResourceOperation {
  operationId: string
  type: 'emergency_reallocation' | 'system_lock' | 'priority_scaling' | 'resource_quarantine'
  severity: 'medium' | 'high' | 'critical'
  status: 'initiated' | 'in_progress' | 'completed' | 'failed' | 'cancelled'
  triggerReason: string
  affectedTenants: number[]
  resourceType: ResourceType
  parameters: {
    sourceAllocation?: {
      tenantId: number
      amount: number
    }
    targetAllocation?: {
      tenantId: number
      amount: number
    }
    lockDuration?: number // minutes
    priorityLevel?: number
    isolationConfig?: Record<string, any>
  }
  executionPlan: {
    totalSteps: number
    completedSteps: number
    currentStep: string
    estimatedDuration: number
    rollbackPlan: string[]
  }
  approvals?: Array<{
    userId: string
    userName: string
    role: string
    action: 'approved' | 'rejected'
    timestamp: string
    comment?: string
  }>
  requiredApprovals: number
  approvalDeadline?: string
  notifications: {
    stakeholders: string[]
    channels: AlertNotificationChannel[]
    automaticUpdates: boolean
  }
  auditTrail: Array<{
    timestamp: string
    action: string
    userId: string
    details: Record<string, any>
  }>
  createdAt: string
  completedAt?: string
  createdBy: string
}

export interface ResourceQuarantine {
  quarantineId: string
  tenantId: number
  tenantName: string
  resourceTypes: ResourceType[]
  reason: string
  severity: 'medium' | 'high' | 'critical'
  startTime: string
  duration?: number // minutes, null for indefinite
  status: 'active' | 'lifted' | 'expired'
  restrictions: {
    preventScaling: boolean
    limitAllocations: boolean
    blockNewResources: boolean
    isolateTraffic: boolean
  }
  allowedOperations: string[]
  monitoringFrequency: number // minutes
  escalationContacts: string[]
  liftConditions: Array<{
    condition: string
    status: 'pending' | 'met'
    verifiedAt?: string
  }>
  createdBy: string
  liftedBy?: string
}

export interface SystemResourceLock {
  lockId: string
  type: 'maintenance' | 'emergency' | 'migration' | 'security_incident'
  scope: 'global' | 'tenant_specific' | 'resource_specific'
  affectedResources: ResourceType[]
  affectedTenants?: number[]
  reason: string
  scheduledStart: string
  estimatedDuration: number // minutes
  actualStart?: string
  actualEnd?: string
  status: 'scheduled' | 'active' | 'completed' | 'cancelled'
  restrictions: {
    preventAllocation: boolean
    preventDeallocation: boolean
    preventScaling: boolean
    preventMigration: boolean
    readOnlyMode: boolean
  }
  bypassUsers: string[] // users who can override the lock
  notifications: {
    advanceNoticeHours: number
    reminderIntervals: number[]
    channels: AlertNotificationChannel[]
    customMessage?: string
  }
  rollbackPlan?: string[]
  createdBy: string
  approvedBy?: string
}

export interface ResourceOptimization {
  type: 'underutilized' | 'overallocated' | 'cost_optimization' | 'performance_boost'
  tenantId: number
  tenantName: string
  resourceType: ResourceType
  currentAllocation: number
  suggestedAllocation: number
  potentialSavings: number
  impactAnalysis: {
    performance: 'positive' | 'negative' | 'neutral'
    cost: number
    availability: 'improved' | 'degraded' | 'unchanged'
  }
  confidence: number
  priority: 'low' | 'medium' | 'high'
  estimatedImplementationTime: number
  requirements: string[]
  risks: string[]
}

export interface BulkResourceOperation {
  operationId: string
  type: 'scale_up' | 'scale_down' | 'rebalance' | 'optimize' | 'emergency_reallocation'
  tenantIds: number[]
  resourceType: ResourceType
  parameters: {
    targetValue?: number
    percentage?: number
    conditions?: Record<string, any>
  }
  status: 'pending' | 'in_progress' | 'completed' | 'failed' | 'cancelled'
  progress: {
    total: number
    completed: number
    failed: number
    errors: Array<{
      tenantId: number
      error: string
      timestamp: string
    }>
  }
  scheduledAt?: string
  startedAt?: string
  completedAt?: string
  createdBy: string
  estimatedDuration: number
  rollbackable: boolean
}

export interface ResourceCapacityPlan {
  planId: string
  name: string
  timeframe: '1month' | '3months' | '6months' | '1year'
  projections: Array<{
    resourceType: ResourceType
    currentCapacity: number
    projectedDemand: number
    recommendedCapacity: number
    growthRate: number
    seasonality: boolean
    confidence: number
  }>
  costs: {
    currentMonthlyCost: number
    projectedMonthlyCost: number
    additionalInvestment: number
    roi: number
  }
  riskAssessment: {
    capacityRisk: 'low' | 'medium' | 'high'
    financialRisk: 'low' | 'medium' | 'high'
    operationalRisk: 'low' | 'medium' | 'high'
    mitigation: string[]
  }
  milestones: Array<{
    date: string
    action: string
    resources: Record<ResourceType, number>
    cost: number
  }>
  createdAt: string
  updatedAt: string
}

// Tenant Migration System Types

export type MigrationType =
  | 'environment_migration'    // Dev/Staging/Production migration
  | 'system_upgrade'          // Database/platform version upgrade
  | 'tenant_consolidation'    // Merging multiple tenants
  | 'data_restructuring'      // Schema or data format changes
  | 'cross_platform'          // Migration to different platform
  | 'disaster_recovery'       // Emergency backup restoration

export type MigrationStatus =
  | 'planning'
  | 'assessing'
  | 'configured'
  | 'executing'
  | 'validating'
  | 'completed'
  | 'failed'
  | 'rolled_back'
  | 'cancelled'
  | 'running'
  | 'paused'

export interface MigrationTarget {
  type: 'environment' | 'tenant' | 'database' | 'platform'
  identifier: string
  name: string
  configuration: Record<string, any>
  requirements: string[]
}

export interface MigrationAssessment {
  assessmentId: string
  migrationType: MigrationType
  sourceTenant: number
  targetConfig: MigrationTarget
  checks: Array<{
    checkId: string
    name: string
    category: 'dependency' | 'compatibility' | 'resource' | 'data_integrity'
    status: 'pending' | 'running' | 'passed' | 'failed' | 'warning'
    result?: {
      passed: boolean
      issues: Array<{
        severity: 'error' | 'warning' | 'info'
        message: string
        resolution?: string
      }>
      recommendations: string[]
    }
    duration?: number
    completedAt?: string
  }>
  resourceRequirements: {
    estimatedTime: number // minutes
    diskSpace: number // GB
    memory: number // GB
    cpu: number // percentage
    networkBandwidth: number // Mbps
  }
  dependencies: Array<{
    type: 'service' | 'data' | 'configuration' | 'external'
    name: string
    status: 'available' | 'unavailable' | 'partially_available'
    impact: 'blocking' | 'degraded' | 'none'
  }>
  riskAssessment: {
    overallRisk: 'low' | 'medium' | 'high' | 'critical'
    risks: Array<{
      category: string
      description: string
      probability: 'low' | 'medium' | 'high'
      impact: 'low' | 'medium' | 'high'
      mitigation: string
    }>
  }
  estimatedDowntime: number // minutes
  rollbackTime: number // minutes
  startedAt: string
  completedAt?: string
  createdBy: string
}

export interface DataSelectionItem {
  id: string
  type: 'table' | 'schema' | 'file' | 'configuration'
  name: string
  displayName: string
  description?: string
  size?: number // bytes
  recordCount?: number
  lastModified?: string
  dependencies: string[]
  children?: DataSelectionItem[]
  selected: boolean
  required: boolean
  migrationStrategy: 'full' | 'incremental' | 'transformation' | 'skip'
  transformationRules?: Array<{
    field: string
    operation: 'rename' | 'convert' | 'merge' | 'split' | 'calculate'
    parameters: Record<string, any>
  }>
}

export interface MigrationConfiguration {
  configId: string
  migrationType: MigrationType
  sourceTenant: number
  targetConfig: MigrationTarget
  dataSelection: DataSelectionItem[]
  schedule: {
    type: 'immediate' | 'scheduled' | 'maintenance_window'
    startTime?: string
    maintenanceWindow?: {
      start: string
      end: string
      timezone: string
    }
  }
  options: {
    createBackup: boolean
    backupLocation?: string
    verifyIntegrity: boolean
    enableRollback: boolean
    rollbackTimeout: number // minutes
    parallelism: number
    batchSize: number
    retryAttempts: number
  }
  notifications: {
    channels: ('email' | 'slack' | 'webhook')[]
    recipients: string[]
    events: ('start' | 'progress' | 'completion' | 'error' | 'rollback')[]
  }
  approvals: Array<{
    role: string
    required: boolean
    approved: boolean
    approvedBy?: string
    approvedAt?: string
    comment?: string
  }>
  createdBy: string
  createdAt: string
  updatedAt: string
}

export interface MigrationExecution {
  executionId: string
  migrationId: string
  configId: string
  status: MigrationStatus
  phases: Array<{
    phaseId: string
    name: string
    description: string
    status: 'pending' | 'running' | 'completed' | 'failed' | 'skipped' | 'warning'
    progress: number // 0-100
    startedAt?: string
    completedAt?: string
    duration?: number // seconds
    logs: Array<{
      timestamp: string
      level: 'info' | 'warn' | 'error' | 'debug'
      message: string
      details?: Record<string, any>
    }>
    metrics: {
      recordsProcessed: number
      recordsTotal: number
      bytesTransferred: number
      bytesTotal: number
      errorsCount: number
      warningsCount: number
    }
    totalRecords?: number
  }>
  overallProgress: number // 0-100
  startedAt?: string
  completedAt?: string
  estimatedCompletion?: string
  performanceMetrics: {
    throughputRecordsPerSecond: number
    throughputBytesPerSecond: number
    averageLatency: number
    errorRate: number
  }
  resourceUsage: {
    cpu: number // percentage
    memory: number // GB
    disk: number // GB
    network: number // Mbps
  }
  backupInfo?: {
    backupId: string
    location: string
    size: number
    createdAt: string
    verified: boolean
  }
  rollbackInfo?: {
    available: boolean
    preparedAt?: string
    rollbackPlan: Array<{
      step: string
      description: string
      estimatedTime: number
    }>
  }
  metrics?:any
  logs?:any
}

export interface MigrationValidation {
  validationId: string
  executionId: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  tests: Array<{
    testId: string
    name: string
    category: 'data_integrity' | 'functional' | 'performance' | 'security'
    status: 'pending' | 'running' | 'passed' | 'failed' | 'warning'
    result?: {
      passed: boolean
      score?: number // 0-100
      metrics: Record<string, number>
      details: Array<{
        check: string
        expected: any
        actual: any
        status: 'passed' | 'failed'
        message?: string
      }>
            issues: Array<{
          severity: 'error' | 'warning' | 'info'
          message: string
          resolution?: string
        }>
        recommendations: string[]
    }
    startedAt?: string
    completedAt?: string
    duration?: number
    score?: number // 0-100
    description?: string
  }>
  overallScore: number // 0-100
  recommendations: Array<{
    priority: 'high' | 'medium' | 'low'
    category: string
    message: string
    action?: string
  }>
  dataConsistencyChecks: {
    recordCountMatches: boolean
    checksumValidation: boolean
    foreignKeyIntegrity: boolean
    customValidations: Array<{
      name: string
      query: string
      expected: any
      actual: any
      passed: boolean
    }>
  }
  performanceBaseline: {
    responseTime: number
    throughput: number
    errorRate: number
    availabilityScore: number
  }
  startedAt: string
  completedAt?: string
}

export interface MigrationWizard {
  wizardId: string
  tenantId: number
  currentStep: number
  totalSteps: number
  stepData: {
    migrationTypeStep: {
      migrationType?: MigrationType
      targetConfig?: Partial<MigrationTarget>
      description?: string
    }
    assessmentStep: {
      assessment?: MigrationAssessment
      assessmentStatus: 'pending' | 'running' | 'completed' | 'failed'
    }
    dataSelectionStep: {
      selectedData: DataSelectionItem[]
      totalSize: number
      estimatedTime: number
    }
    configurationStep: {
      configuration?: MigrationConfiguration
      validated: boolean
    }
    executionStep: {
      execution?: MigrationExecution
      monitoring: boolean
    }
    validationStep: {
      validation?: MigrationValidation
      testsCompleted: boolean
    }
    completionStep: {
      completed: boolean
      auditReport?: string
      cleanupCompleted: boolean
    }
  }
  createdAt: string
  updatedAt: string
  createdBy: string
}

// Security Audit Management Types
export type SecurityAuditCategory =
  | 'authentication'
  | 'authorization'
  | 'data_access'
  | 'system_events'
  | 'admin_actions'
  | 'compliance'

export type SecurityEventSeverity = 'low' | 'medium' | 'high' | 'critical'

export type SecurityEventType =
  | 'login_success'
  | 'login_failure'
  | 'password_change'
  | 'mfa_event'
  | 'permission_change'
  | 'role_assignment'
  | 'access_denial'
  | 'data_export'
  | 'data_modification'
  | 'config_change'
  | 'policy_violation'
  | 'suspicious_activity'
  | 'vulnerability_detected'

export type ComplianceRegulation = 'gdpr' | 'sox' | 'hipaa' | 'soc2' | 'iso27001'

export interface SecurityAuditLog {
  logId: string
  tenantId: number
  category: SecurityAuditCategory
  eventType: SecurityEventType
  severity: SecurityEventSeverity
  userId?: number
  userEmail?: string
  resourceId?: string
  resourceType?: string
  description: string
  metadata?: Record<string, any>
  ipAddress?: string
  userAgent?: string
  sessionId?: string
  location?: {
    country: string
    region: string
    city: string
  }
  timestamp: string
  processed: boolean
}

export interface SecurityEvent {
  eventId: string
  tenantId: number
  type: SecurityEventType
  severity: SecurityEventSeverity
  title: string
  description: string
  affectedUsers: string[]
  affectedResources: string[]
  detectionMethod: 'automated' | 'manual' | 'reported'
  status: 'open' | 'investigating' | 'resolved' | 'false_positive'
  assignedTo?: string
  remediationSteps?: string[]
  riskScore: number
  createdAt: string
  updatedAt: string
  resolvedAt?: string
}

export interface ComplianceReport {
  reportId: string
  tenantId: number
  regulation: ComplianceRegulation
  period: {
    startDate: string
    endDate: string
  }
  overallScore: number
  complianceStatus: 'compliant' | 'non_compliant' | 'partially_compliant'
  sections: {
    sectionId: string
    name: string
    requirements: {
      requirementId: string
      description: string
      status: 'compliant' | 'non_compliant' | 'not_applicable'
      evidence?: string[]
      gaps?: string[]
    }[]
    score: number
  }[]
  recommendations: {
    priority: 'low' | 'medium' | 'high' | 'critical'
    description: string
    action: string
    dueDate?: string
  }[]
  auditTrail: {
    timestamp: string
    action: string
    userId: number
    details: string
  }[]
  generatedAt: string
  generatedBy: string
}

export interface SecurityIncident {
  incidentId: string
  tenantId: number
  title: string
  description: string
  severity: SecurityEventSeverity
  category: SecurityAuditCategory
  status: 'open' | 'assigned' | 'in_progress' | 'resolved' | 'closed'
  priority: 'p1' | 'p2' | 'p3' | 'p4'
  assignedTo?: string
  reportedBy: string
  affectedSystems: string[]
  timeline: {
    timestamp: string
    action: string
    userId: number
    notes?: string
  }[]
  containmentActions: {
    action: string
    status: 'pending' | 'in_progress' | 'completed'
    assignedTo: string
    dueDate: string
  }[]
  rootCause?: string
  lessons?: string[]
  createdAt: string
  updatedAt: string
  resolvedAt?: string
}

export interface SecurityMetrics {
  tenantId: number
  period: {
    startDate: string
    endDate: string
  }
  overallScore: number
  metrics: {
    totalAuditLogs: number
    securityEvents: number
    criticalEvents: number
    resolvedIncidents: number
    activeIncidents: number
    averageResolutionTime: number
    complianceScore: number
    vulnerabilities: {
      critical: number
      high: number
      medium: number
      low: number
    }
    authenticationMetrics: {
      successfulLogins: number
      failedLogins: number
      mfaAdoption: number
    }
    accessControlMetrics: {
      permissionChanges: number
      roleModifications: number
      accessDenials: number
    }
  }
  trends: {
    date: string
    score: number
    incidents: number
  }[]
  lastUpdated: string
}

// System Health Monitoring Types
export interface SystemResourceMetric {
  id: string
  name: string
  current: number
  average: number
  peak: number
  threshold: {
    warning: number
    critical: number
  }
  unit: string
  trend: 'up' | 'down' | 'stable'
  trendValue: number
  historical: Array<{
    timestamp: string
    value: number
  }>
  recommendations?: string[]
}

export interface SystemResource {
  cpu: SystemResourceMetric
  memory: SystemResourceMetric
  storage: SystemResourceMetric
  network: SystemResourceMetric
  database: SystemResourceMetric
}

export interface ResourceRecommendation {
  id: string
  type: 'scale-up' | 'scale-down' | 'optimize'
  resource: 'cpu' | 'memory' | 'disk' | 'network'
  description: string
  impact: 'high' | 'medium' | 'low'
  estimatedSaving?: number
}

export interface SystemMetrics {
  responseTime: number
  throughput: number
  errorRate: number
  uptime: number
  lastUpdated: Date
}

export interface PlatformStats {
  totalTenants: number
  activeTenants: number
  suspendedTenants: number
  totalUsers: number
  activeUsers: number
  totalLeads: number
  leadsToday: number
  totalRevenue: number
  revenueThisMonth: number
}

// Global Analytics Types
export interface GlobalAnalytics {
  tenantId: number
  tenantName: string
  leads: number
  users: number
  revenue: number
  conversionRate: number
  timestamp: Date
}

export interface TenantComparison {
  tenantName: string
  value: number
  change: number
  trend: 'up' | 'down' | 'stable'
}