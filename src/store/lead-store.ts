import { create } from 'zustand'
import type { LeadStatus, LeadUser, SourceTypeOption } from '@/types/lead-types';
import { LeadsService } from '@/services/leads-service';

export interface LeadStore {
  // Data
  statuses: LeadStatus[]
  fullStatuses: LeadStatus[] // Cache for all statuses
  leadUsers: LeadUser[]
  sourceTypes: SourceTypeOption[]

  // Cache loading flags
  loaded: {
    statuses: boolean,
    leadUsers: boolean,
    sourceTypes: boolean,
  }
  setLoaded: (key: 'statuses' | 'leadUsers' | 'sourceTypes', value: boolean) => void

  // Loading state
  loading: boolean

  // Error handling
  error: string | null

  // Actions
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void

  // Async actions
  fetchStatuses: (category?: string) => Promise<void>
  fetchLeadUsers: (skipIsolation?: boolean) => Promise<void>
  fetchSourceTypes: (skipIsolation?: boolean) => Promise<void>

  // Tenant isolation helper
  ensureTenantIsolation: () => void

  // Lead Update Drawer state
  isUpdateDrawerOpen: boolean
  selectedLeadIdForUpdate: number | null
  openUpdateDrawer: (leadId: number) => void
  closeUpdateDrawer: () => void
}

export const useLeadStore = create<LeadStore>((set, get) => ({
  // Initial state
  statuses: [],
  fullStatuses: [],
  leadUsers: [],
  sourceTypes: [],

  loaded: {
    statuses: false,
    leadUsers: false,
    sourceTypes: false,
  },

  loading: false,
  error: null,

  // Actions
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  // Cache handling
  setLoaded: (key: 'statuses' | 'leadUsers' | 'sourceTypes', value: boolean) => {
    set((state) => ({
      loaded: { ...state.loaded, [key]: value }
    }))
  },

  // Tenant isolation helper
  ensureTenantIsolation: () => {
    // This would typically check tenant context
    // Simplified for this example
    const tenantId = 'current-tenant'; // In real app, get from auth store
    if (!tenantId) {
      throw new Error('No tenant context available');
    }
  },

  // Async actions
  fetchStatuses: async (category?: string) => {
    // If no category (requesting all), and we already have fullStatuses, just use them
    if (!category && get().fullStatuses.length > 0) {
      set({ statuses: get().fullStatuses });
      return;
    }

    // Even if loaded, we fetch if it's a specific category to ensure we get filtered data
    // However, if we are fetching "all" and it's already marked as loaded, we skip
    if (!category && get().loaded.statuses) {
      set({ statuses: get().fullStatuses });
      return;
    }

    try {
      const statusList = await LeadsService.getLeadStatusList(category);

      if (!category) {
        // Store in both if fetching all
        set({ statuses: statusList, fullStatuses: statusList });
        get().setLoaded('statuses', true);
      } else {
        // Just update display statuses for the specific category
        set({ statuses: statusList });
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch statuses'
      get().setError(errorMessage)
    }
  },

  fetchLeadUsers: async (skipIsolation = false, search?: string) => {
    const { setLoading, setError } = get()

    // Don't use cache if searching
    if (get().loaded.leadUsers && !search) {
      return
    }

    try {
      setLoading(true)

      if (!skipIsolation) {
        get().ensureTenantIsolation()
      }

      const users = await LeadsService.getLeadUsers(search)
      set({ leadUsers: users })
      if (!search) { // Only set loaded if not searching
        get().setLoaded('leadUsers', true)
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch lead users'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  },

  fetchSourceTypes: async (skipIsolation = false) => {
    const { setLoading, setError } = get()

    if (get().loaded.sourceTypes) {
      return
    }

    try {
      setLoading(true)

      if (!skipIsolation) {
        get().ensureTenantIsolation()
      }

      const sourceTypes = await LeadsService.getSourceTypes()
      set({ sourceTypes })
      get().setLoaded('sourceTypes', true)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch source types'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  },

  // Lead Update Drawer state
  isUpdateDrawerOpen: false,
  selectedLeadIdForUpdate: null,
  openUpdateDrawer: (leadId: number) => set({
    selectedLeadIdForUpdate: leadId,
    isUpdateDrawerOpen: true
  }),
  closeUpdateDrawer: () => set({
    isUpdateDrawerOpen: false,
    selectedLeadIdForUpdate: null
  }),
}))