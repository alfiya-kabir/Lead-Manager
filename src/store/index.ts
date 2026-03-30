// Re-export all stores from this central index

// Original stores (enhanced)
export { useThemeStore } from './theme-store'
export { useLanguageStore } from './language-store'
export { useLeadStore } from './lead-store'
export { useUIStore } from './ui-store'
export { useAuthStore } from './auth-store'
// export { useConnectionStore } from './connection-store'

// New enhanced multi-tenant stores
export { usePlatformAdminStore } from './platform-admin-store'
export { useMultiTenantStore } from './multi-tenant-store'
export { useRolePermissionStore } from './role-permission-store'
export { useRealTimeStore } from './real-time-store'

// Enhanced utility hooks from role-permission store
export { 
  usePermissionCheck,
  useComponentPermission,
  useFeaturePermission,
  useNavigationItems 
} from './role-permission-store'

// Store types - Original
export type { ThemeStore } from './theme-store'
export type { LanguageStore } from './language-store'
export type { LeadStore } from './lead-store'
export type { UIStore } from './ui-store'
export type { AuthStore } from './auth-store'
// export type { ConnectionState } from './connection-store'

// Store types - New enhanced
export type { PlatformAdminStore } from './platform-admin-store'
export type { MultiTenantStore } from './multi-tenant-store'
export type { RolePermissionStore } from './role-permission-store'
export type { RealTimeStore } from './real-time-store'

// Enhanced store type definitions
export type {
  UserType,
  TenantContext,
  Permission,
  RoleDefinition,
  WebSocketConnection,
  RealTimeEvent,
  NotificationMessage,
  PlatformMetrics,
  TenantAnalytics,
  StoreEvent,
  StoreSubscription
} from '@/types/store-types'