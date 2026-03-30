import { create } from 'zustand'
import { useRolePermissionStore } from './role-permission-store'

export interface UIStore {
  // Sidebar state
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  toggleSidebar: () => void
  
  // Loading states
  isLoading: boolean
  setIsLoading: (loading: boolean) => void
  
  // Modal states
  modals: Record<string, boolean>
  openModal: (modalId: string) => void
  closeModal: (modalId: string) => void
  closeAllModals: () => void
  
  // Toast notifications
  toasts: Array<{
    id: string
    type: 'success' | 'error' | 'warning' | 'info'
    title: string
    message?: string
    duration?: number
  }>
  addToast: (toast: Omit<UIStore['toasts'][0], 'id'>) => void
  removeToast: (id: string) => void
  
  // Search state
  searchQuery: string
  setSearchQuery: (query: string) => void
  
  // Filter states
  filters: Record<string, any>
  setFilter: (key: string, value: any) => void
  clearFilters: () => void
  
  // View preferences
  viewMode: 'grid' | 'list'
  setViewMode: (mode: 'grid' | 'list') => void
  
  // Role-based UI state
  visibleComponents: Set<string>
  hiddenComponents: Set<string>
  disabledActions: Set<string>
  roleBasedStyles: Record<string, any>
  
  // Permission-based UI actions
  showComponent: (componentId: string) => void
  hideComponent: (componentId: string) => void
  toggleComponentVisibility: (componentId: string) => void
  enableAction: (actionId: string) => void
  disableAction: (actionId: string) => void
  isComponentVisible: (componentId: string) => boolean
  isActionEnabled: (actionId: string) => boolean
  
  // Role-based layout management
  updateUIForRole: () => void
  applyRoleBasedStyles: (componentId: string, styles: any) => void
  getRoleBasedStyles: (componentId: string) => any
}

export const useUIStore = create<UIStore>((set, get) => ({
  // Sidebar state
  sidebarOpen: true,
  setSidebarOpen: (open: boolean) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  
  // Loading states
  isLoading: false,
  setIsLoading: (loading: boolean) => set({ isLoading: loading }),
  
  // Modal states
  modals: {},
  openModal: (modalId: string) => 
    set((state) => ({ 
      modals: { ...state.modals, [modalId]: true } 
    })),
  closeModal: (modalId: string) => 
    set((state) => ({ 
      modals: { ...state.modals, [modalId]: false } 
    })),
  closeAllModals: () => set({ modals: {} }),
  
  // Toast notifications
  toasts: [],
  addToast: (toast) => {
    const id = Math.random().toString(36).substr(2, 9)
    const newToast = { ...toast, id }
    
    set((state) => ({ 
      toasts: [...state.toasts, newToast] 
    }))
    
    // Auto-remove toast after duration (default 5s)
    setTimeout(() => {
      get().removeToast(id)
    }, toast.duration || 5000)
  },
  removeToast: (id: string) => 
    set((state) => ({ 
      toasts: state.toasts.filter(toast => toast.id !== id) 
    })),
  
  // Search state
  searchQuery: '',
  setSearchQuery: (query: string) => set({ searchQuery: query }),
  
  // Filter states
  filters: {},
  setFilter: (key: string, value: any) => 
    set((state) => ({ 
      filters: { ...state.filters, [key]: value } 
    })),
  clearFilters: () => set({ filters: {} }),
  
  // View preferences
  viewMode: 'list',
  setViewMode: (mode: 'grid' | 'list') => set({ viewMode: mode }),
  
  // Role-based UI state
  visibleComponents: new Set(),
  hiddenComponents: new Set(),
  disabledActions: new Set(),
  roleBasedStyles: {},
  
  // Permission-based UI actions
  showComponent: (componentId: string) => {
    set((state) => {
      const newVisibleComponents = new Set(state.visibleComponents)
      const newHiddenComponents = new Set(state.hiddenComponents)
      
      newVisibleComponents.add(componentId)
      newHiddenComponents.delete(componentId)
      
      return {
        visibleComponents: newVisibleComponents,
        hiddenComponents: newHiddenComponents
      }
    })
  },

  hideComponent: (componentId: string) => {
    set((state) => {
      const newVisibleComponents = new Set(state.visibleComponents)
      const newHiddenComponents = new Set(state.hiddenComponents)
      
      newVisibleComponents.delete(componentId)
      newHiddenComponents.add(componentId)
      
      return {
        visibleComponents: newVisibleComponents,
        hiddenComponents: newHiddenComponents
      }
    })
  },

  toggleComponentVisibility: (componentId: string) => {
    const { isComponentVisible } = get()
    if (isComponentVisible(componentId)) {
      get().hideComponent(componentId)
    } else {
      get().showComponent(componentId)
    }
  },

  enableAction: (actionId: string) => {
    set((state) => {
      const newDisabledActions = new Set(state.disabledActions)
      newDisabledActions.delete(actionId)
      return { disabledActions: newDisabledActions }
    })
  },

  disableAction: (actionId: string) => {
    set((state) => {
      const newDisabledActions = new Set(state.disabledActions)
      newDisabledActions.add(actionId)
      return { disabledActions: newDisabledActions }
    })
  },

  isComponentVisible: (componentId: string) => {
    const { visibleComponents, hiddenComponents } = get()
    
    // If explicitly hidden, return false
    if (hiddenComponents.has(componentId)) {
      return false
    }
    
    // If explicitly shown, return true
    if (visibleComponents.has(componentId)) {
      return true
    }
    
    // Default behavior: check permissions
    const rolePermissionStore = useRolePermissionStore.getState()
    return rolePermissionStore.checkComponentPermission(componentId)
  },

  isActionEnabled: (actionId: string) => {
    const { disabledActions } = get()
    
    // If explicitly disabled, return false
    if (disabledActions.has(actionId)) {
      return false
    }
    
    // Default behavior: check permissions
    const rolePermissionStore = useRolePermissionStore.getState()
    return rolePermissionStore.checkFeaturePermission(actionId)
  },

  // Role-based layout management
  updateUIForRole: () => {
    const rolePermissionStore = useRolePermissionStore.getState()
    const { hiddenComponents, disabledFeatures } = rolePermissionStore
    
    // Update hidden components based on role permissions
    set((state) => {
      const newHiddenComponents = new Set([...state.hiddenComponents, ...hiddenComponents])
      const newDisabledActions = new Set([...state.disabledActions, ...disabledFeatures])
      
      return {
        hiddenComponents: newHiddenComponents,
        disabledActions: newDisabledActions
      }
    })
    
    // Apply role-specific UI modifications
    const { userRoles } = rolePermissionStore
    
    // Example role-based UI customization
    userRoles.forEach(role => {
      switch (role.userType) {
        case 'SUPER_ADMIN':
        case 'PLATFORM_ADMIN':
          // Show all components for platform admins
          get().showComponent('platform-admin-panel')
          get().showComponent('tenant-switcher')
          get().showComponent('system-metrics')
          break
          
        case 'TENANT_ADMIN':
          // Show tenant admin specific components
          get().showComponent('tenant-settings')
          get().showComponent('user-management')
          get().hideComponent('platform-admin-panel')
          break
          
        case 'TENANT_USER':
          // Minimal UI for regular tenant users
          get().hideComponent('admin-panel')
          get().hideComponent('user-management')
          get().hideComponent('tenant-settings')
          break
          
        case 'MARKETING_TEAM':
          // Marketing specific UI
          get().showComponent('campaign-tools')
          get().showComponent('analytics-dashboard')
          get().hideComponent('lead-assignment')
          break
      }
    })
  },

  applyRoleBasedStyles: (componentId: string, styles: any) => {
    set((state) => ({
      roleBasedStyles: {
        ...state.roleBasedStyles,
        [componentId]: styles
      }
    }))
  },

  getRoleBasedStyles: (componentId: string) => {
    const { roleBasedStyles } = get()
    return roleBasedStyles[componentId] || {}
  }
}))