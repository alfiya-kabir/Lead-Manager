# Enhanced Multi-Store Zustand Architecture

## Overview

This enhanced Zustand store architecture provides comprehensive multi-tenant, role-based state management with real-time capabilities for the Lead Management MVP platform.

## Architecture Design

### Store Hierarchy

```
┌─────────────────────────────────────────────────────────────┐
│                    Application State                        │
├─────────────────────────────────────────────────────────────┤
│  Core Stores (Enhanced)                                    │
│  ├── AuthStore (Enhanced)                                  │
│  ├── LeadStore (Enhanced w/ Tenant Isolation)              │
│  ├── UIStore (Enhanced w/ Role-Based UI)                   │
│  ├── ThemeStore, LanguageStore, ConnectionStore            │
├─────────────────────────────────────────────────────────────┤
│  Multi-Tenant Stores                                       │
│  ├── PlatformAdminStore (Platform Operations)              │
│  ├── MultiTenantStore (Tenant Context & Isolation)         │
│  ├── RolePermissionStore (Dynamic Permissions)             │
│  └── RealTimeStore (WebSocket & Live Updates)              │
└─────────────────────────────────────────────────────────────┘
```

## Store Communication Patterns

### 1. Authentication Flow

```mermaid
graph TD
    A[User Login] --> B[AuthStore.login]
    B --> C[Initialize User Context]
    C --> D[RolePermissionStore.loadUserPermissions]
    C --> E[MultiTenantStore.setCurrentTenant]
    C --> F[RealTimeStore.connectToTenant]
    D --> G[UIStore.updateUIForRole]
    E --> H[LeadStore.ensureTenantIsolation]
```

### 2. Tenant Switching Flow

```mermaid
graph TD
    A[Platform Admin] --> B[AuthStore.switchTenant]
    B --> C[MultiTenantStore.switchTenant]
    C --> D[Clear Previous Tenant Cache]
    D --> E[RolePermissionStore.refreshPermissions]
    E --> F[RealTimeStore.reconnect]
    F --> G[UIStore.updateUIForRole]
    G --> H[LeadStore.fetchLeads]
```

### 3. Real-Time Updates Flow

```mermaid
graph TD
    A[WebSocket Event] --> B[RealTimeStore.handleMessage]
    B --> C{Event Type}
    C -->|lead_update| D[LeadStore.updateLead]
    C -->|notification| E[RealTimeStore.addNotification]
    C -->|user_presence| F[Update Online Users]
    D --> G[UIStore.showToast]
```

## Key Features

### Multi-Tenant Data Isolation

The architecture ensures complete data separation between tenants:

1. **Tenant Context Validation**: Every API call validates tenant context
2. **Cache Separation**: Tenant-specific data caching with automatic expiration
3. **Real-Time Isolation**: WebSocket connections scoped to tenant boundaries
4. **Access Control**: Comprehensive permission checking before data access

### Role-Based UI Management

Dynamic UI adaptation based on user roles:

1. **Component Visibility**: Show/hide components based on permissions
2. **Action Control**: Enable/disable actions based on role capabilities
3. **Navigation Generation**: Dynamic menu generation per role
4. **Style Customization**: Role-specific UI theming and layouts

### Real-Time Capabilities

Comprehensive real-time communication system:

1. **Tenant-Scoped Connections**: Separate WebSocket per tenant
2. **Event Management**: Type-safe event subscription system
3. **Presence Management**: User online/offline tracking
4. **Notification System**: Multi-channel notification delivery

## Store Implementations

### 1. Enhanced AuthStore

**Purpose**: Central authentication with multi-tenant and role integration

**Key Features**:
- Multi-tenant login support
- Role-based authentication
- Tenant switching for platform users
- Automatic context initialization

**Usage**:
```typescript
const { user, login, switchTenant, hasRole } = useAuthStore()

// Login with tenant
await login({ email, password, tenantKey })

// Switch tenant (platform users only)
await switchTenant(tenantId)

// Check role
if (hasRole('TENANT_ADMIN')) {
  // Show admin features
}
```

### 2. MultiTenantStore

**Purpose**: Tenant context management and data isolation

**Key Features**:
- Tenant context management
- Data isolation enforcement
- Tenant-specific caching
- Configuration management

**Usage**:
```typescript
const { currentTenant, ensureDataIsolation, getCachedData } = useMultiTenantStore()

// Ensure tenant isolation
ensureDataIsolation(tenantId)

// Get cached tenant data
const leads = getCachedData<Lead>(tenantId, 'leads')
```

### 3. RolePermissionStore

**Purpose**: Dynamic role-based permissions and UI control

**Key Features**:
- Permission checking
- UI component control
- Dynamic navigation
- Role-based filtering

**Usage**:
```typescript
const { checkPermission, navigationItems } = useRolePermissionStore()

// Check specific permission
const canEdit = checkPermission('leads', 'edit')

// Use utility hooks
const isVisible = useComponentPermission('admin-panel')
const canCreateLeads = useFeaturePermission('lead-creation')
```

### 4. RealTimeStore

**Purpose**: WebSocket connections and live updates

**Key Features**:
- Multi-tenant WebSocket management
- Event subscription system
- Notification management
- User presence tracking

**Usage**:
```typescript
const { connectToTenant, subscribeToEvent, notifications } = useRealTimeStore()

// Connect to tenant real-time updates
await connectToTenant(tenantId)

// Subscribe to events
subscribeToEvent('lead_update', (event) => {
  console.log('Lead updated:', event.data)
})
```

### 5. Enhanced LeadStore

**Purpose**: Lead management with tenant isolation

**Key Features**:
- Tenant-scoped lead data
- Automatic cache management
- Real-time lead updates
- Access validation

**Usage**:
```typescript
const { fetchLeads, validateLeadAccess, getLeadsForCurrentTenant } = useLeadStore()

// Fetch leads (automatically tenant-scoped)
await fetchLeads()

// Validate access to specific lead
const hasAccess = validateLeadAccess(leadId)
```

### 6. Enhanced UIStore

**Purpose**: Role-based UI state management

**Key Features**:
- Component visibility control
- Action state management
- Role-based styling
- Dynamic layout adaptation

**Usage**:
```typescript
const { isComponentVisible, isActionEnabled, updateUIForRole } = useUIStore()

// Check component visibility
const showAdminPanel = isComponentVisible('admin-panel')

// Update UI based on current role
updateUIForRole()
```

### 7. PlatformAdminStore

**Purpose**: Platform-level operations and analytics

**Key Features**:
- System metrics and analytics
- Tenant management
- Platform-wide operations
- System health monitoring

**Usage**:
```typescript
const { fetchPlatformMetrics, tenants, createTenant } = usePlatformAdminStore()

// Fetch platform metrics
await fetchPlatformMetrics()

// Create new tenant
const newTenant = await createTenant(tenantData)
```

## Error Handling and Fallbacks

### Centralized Error Handling

Each store implements consistent error handling:

1. **Graceful Degradation**: Continue operation with reduced functionality
2. **Error Recovery**: Automatic retry mechanisms with exponential backoff
3. **User Feedback**: Clear error messages and recovery suggestions
4. **Logging**: Comprehensive error logging for debugging

### Fallback Mechanisms

1. **Cache Fallbacks**: Use cached data when API calls fail
2. **Permission Defaults**: Safe defaults when permissions can't be loaded
3. **Connection Recovery**: Automatic WebSocket reconnection
4. **State Recovery**: Restore state from localStorage when possible

## Performance Optimizations

### Caching Strategy

1. **Tenant-Specific Caching**: Separate cache per tenant with TTL
2. **Permission Caching**: Cache permission checks to reduce computation
3. **Real-Time Throttling**: Debounce high-frequency WebSocket events
4. **Selective Updates**: Only update affected components on state changes

### Memory Management

1. **Cache Expiration**: Automatic cache cleanup
2. **Connection Management**: Proper WebSocket cleanup
3. **Event Cleanup**: Remove event listeners on unmount
4. **State Pruning**: Remove unused tenant data

## Security Considerations

### Data Isolation

1. **Tenant Validation**: Every operation validates tenant context
2. **Permission Checks**: All UI actions check permissions first
3. **Token Management**: Secure token storage and refresh
4. **Cross-Tenant Prevention**: Strict boundaries between tenant data

### Best Practices

1. **Input Validation**: Validate all user inputs
2. **Permission Verification**: Check permissions before state changes
3. **Secure Communication**: HTTPS/WSS only for production
4. **Audit Logging**: Track all admin and sensitive operations

## Usage Examples

### Component Integration

```typescript
import React from 'react'
import { useAuthStore, useRolePermissionStore, useUIStore } from '@/store'

const DashboardComponent = () => {
  const { user } = useAuthStore()
  const { checkPermission } = useRolePermissionStore()
  const { isComponentVisible } = useUIStore()

  const canViewAnalytics = checkPermission('analytics', 'view')
  const showAdminPanel = isComponentVisible('admin-panel')

  return (
    <div>
      <h1>Welcome, {user?.username}</h1>
      
      {canViewAnalytics && <AnalyticsWidget />}
      {showAdminPanel && <AdminPanel />}
    </div>
  )
}
```

### Route Protection

```typescript
import { useAuthStore, useRolePermissionStore } from '@/store'

const ProtectedRoute = ({ children, requiredPermission }) => {
  const { isAuthenticated } = useAuthStore()
  const { checkPermission } = useRolePermissionStore()

  if (!isAuthenticated) {
    return <Navigate to="/login" />
  }

  if (requiredPermission && !checkPermission(requiredPermission.resource, requiredPermission.action)) {
    return <AccessDenied />
  }

  return children
}
```

## Development Guidelines

### Store Creation

1. **Single Responsibility**: Each store manages one domain
2. **Type Safety**: Full TypeScript coverage
3. **Testing**: Comprehensive unit tests for all actions
4. **Documentation**: Clear JSDoc comments for all public methods

### State Updates

1. **Immutability**: Always use immutable updates
2. **Optimistic Updates**: Update UI immediately, rollback on error
3. **Event Emission**: Notify other stores of important changes
4. **Validation**: Validate all state changes

### Performance

1. **Selective Subscriptions**: Only subscribe to needed state slices
2. **Memoization**: Use React.memo for expensive computations
3. **Debouncing**: Debounce frequent operations
4. **Lazy Loading**: Load data only when needed

This architecture provides a robust, scalable foundation for multi-tenant, role-based applications with real-time capabilities while maintaining security and performance.