import { useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import { useLeadStore } from '@/store/lead-store'
import { createBulkNotification, type BulkOperationResult } from '@/utils/notification-utils'
import { validateBulkOperation, requiresConfirmation, getConfirmationMessage, type ValidationContext } from '@/utils/bulk-validation'
import type { Lead, LeadStatus } from '@/types'

export interface LeadModalState {
  addModal: boolean
  editModal: boolean
  viewDrawer: boolean
  deleteDialog: boolean
  exportModal: boolean
  importModal: boolean
}

export interface LeadActions {
  // Modal state management
  modalState: LeadModalState
  selectedLead: Lead | null
  openAddModal: () => void
  openEditModal: (lead: Lead) => void
  openViewDrawer: (lead: Lead) => void
  openDeleteDialog: (lead: Lead) => void
  openExportModal: () => void
  openImportModal: () => void
  closeAllModals: () => void
  
  // Bulk operations
  selectedLeadIds: number[]
  selectLead: (leadId: number) => void
  deselectLead: (leadId: number) => void
  selectAllLeads: (leadIds: number[]) => void
  clearSelection: () => void
  toggleLeadSelection: (leadId: number) => void
  
  // Lead operations
  handleLeadCreated: () => void
  handleLeadUpdated: () => void
  handleLeadDeleted: () => void
  // handleBulkAction: (action: string, data?: any) => Promise<void>
  
  // Direct bulk operation handlers
  // handleBulkDelete: (onProgress?: (processed: number, total: number) => void) => Promise<void>
  // handleBulkStatusUpdate: (status: string) => Promise<void>
  // handleBulkAssign: (assigneeId: string) => Promise<void>
}

export const useLeadActions = (): LeadActions => {
  const { t } = useTranslation()
  const bulkNotification = createBulkNotification(t)
  const { 
    // leads,
    // // fetchLeads, 
    // bulkUpdateLeads, 
    // // bulkDeleteLeads, 
    // bulkAssignLeads, 
    // bulkStatusUpdate 
  } = useLeadStore()
  
  // Modal state
  const [modalState, setModalState] = useState<LeadModalState>({
    addModal: false,
    editModal: false,
    viewDrawer: false,
    deleteDialog: false,
    exportModal: false,
    importModal: false
  })
  
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [selectedLeadIds, setSelectedLeadIds] = useState<number[]>([])

  // Modal management
  const openAddModal = useCallback(() => {
    setModalState(prev => ({ ...prev, addModal: true }))
    setSelectedLead(null)
  }, [])

  const openEditModal = useCallback((lead: Lead) => {
    setModalState(prev => ({ ...prev, editModal: true }))
    setSelectedLead(lead)
  }, [])

  const openViewDrawer = useCallback((lead: Lead) => {
    setModalState(prev => ({ ...prev, viewDrawer: true }))
    setSelectedLead(lead)
  }, [])

  const openDeleteDialog = useCallback((lead: Lead) => {
    setModalState(prev => ({ ...prev, deleteDialog: true }))
    setSelectedLead(lead)
  }, [])

  const openExportModal = useCallback(() => {
    setModalState(prev => ({ ...prev, exportModal: true }))
  }, [])

  const openImportModal = useCallback(() => {
    setModalState(prev => ({ ...prev, importModal: true }))
  }, [])

  const closeAllModals = useCallback(() => {
    setModalState({
      addModal: false,
      editModal: false,
      viewDrawer: false,
      deleteDialog: false,
      exportModal: false,
      importModal: false
    })
    setSelectedLead(null)
  }, [])

  // Selection management
  const selectLead = useCallback((leadId: number) => {
    setSelectedLeadIds(prev => 
      prev.includes(leadId) ? prev : [...prev, leadId]
    )
  }, [])

  const deselectLead = useCallback((leadId: number) => {
    setSelectedLeadIds(prev => prev.filter(id => id !== leadId))
  }, [])

  const selectAllLeads = useCallback((leadIds: number[]) => {
    setSelectedLeadIds(leadIds)
  }, [])

  const clearSelection = useCallback(() => {
    setSelectedLeadIds([])
  }, [])

  const toggleLeadSelection = useCallback((leadId: number) => {
    setSelectedLeadIds(prev =>
      prev.includes(leadId) 
        ? prev.filter(id => id !== leadId)
        : [...prev, leadId]
    )
  }, [])

  // Lead operation handlers
  const handleLeadCreated = useCallback(() => {
    closeAllModals()
    // fetchLeads?.()
  }, [closeAllModals])

  const handleLeadUpdated = useCallback(() => {
    closeAllModals()
    // fetchLeads?.()
  }, [closeAllModals])

  const handleLeadDeleted = useCallback(() => {
    closeAllModals()
    clearSelection()
  }, [closeAllModals, clearSelection])

  // Direct bulk operation methods with better error handling
  // const handleBulkDelete = useCallback(async (onProgress?: (processed: number, total: number) => void): Promise<void> => {
  //   if (selectedLeadIds.length === 0) {
  //     toast.error(t('leads.messages.noLeadsSelected', 'No leads selected'))
  //     return
  //   }

  //   // Get selected leads for validation
  //   const selectedLeads = leads.filter(lead => selectedLeadIds.includes(lead.id))
    
  //   // Validate the operation
  //   const validationContext: ValidationContext = {
  //     operation: 'delete',
  //     leads: selectedLeads,
  //     userPermissions: ['leads:delete'] // In a real app, get from auth context
  //   }
    
  //   const validation = validateBulkOperation(validationContext)
    
  //   // Handle validation errors
  //   if (!validation.isValid) {
  //     toast.error(`Validation failed: ${validation.errors.join(', ')}`)
  //     return
  //   }
    
  //   // Show confirmation if there are warnings
  //   if (requiresConfirmation(validation)) {
  //     const confirmMessage = getConfirmationMessage(validation, 'delete')
  //     if (!window.confirm(confirmMessage)) {
  //       return
  //     }
  //   }

  //   try {
  //     if (bulkDeleteLeads) {
  //       // Use only valid lead IDs
  //       const leadIdsToDelete = validation.validLeadIds.length > 0 ? validation.validLeadIds : selectedLeadIds
  //       const result = await bulkDeleteLeads(leadIdsToDelete, onProgress)
        
  //       // Map API response to our notification format
  //       const notificationResult: BulkOperationResult = {
  //         operation: 'delete',
  //         totalCount: result.totalCount,
  //         successCount: result.successCount,
  //         failedCount: result.failedCount,
  //         errors: result.errors?.map(err => err.error)
  //       }
        
  //       // Show appropriate notification based on result
  //       bulkNotification.showOperationSummary(notificationResult)
        
  //       clearSelection()
  //       fetchLeads?.()
  //     }
  //   } catch (error) {
  //     const result: BulkOperationResult = {
  //       operation: 'delete',
  //       totalCount: selectedLeadIds.length,
  //       failedCount: selectedLeadIds.length
  //     }
  //     bulkNotification.showBulkError(result, error instanceof Error ? error.message : undefined)
  //   }
  // }, [selectedLeadIds, leads, bulkDeleteLeads, clearSelection, fetchLeads, t, bulkNotification])

  // const handleBulkStatusUpdate = useCallback(async (status: string): Promise<void> => {
  //   if (selectedLeadIds.length === 0) {
  //     toast.error(t('leads.messages.noLeadsSelected', 'No leads selected'))
  //     return
  //   }

  //   // Get selected leads for validation
  //   const selectedLeads = leads.filter(lead => selectedLeadIds.includes(lead.id))
    
  //   // Validate the operation
  //   const validationContext: ValidationContext = {
  //     operation: 'statusUpdate',
  //     leads: selectedLeads,
  //     operationData: { status },
  //     userPermissions: ['leads:update'] // In a real app, get from auth context
  //   }
    
  //   const validation = validateBulkOperation(validationContext)
    
  //   // Handle validation errors
  //   if (!validation.isValid) {
  //     toast.error(`Validation failed: ${validation.errors.join(', ')}`)
  //     return
  //   }
    
  //   // Show confirmation if there are warnings
  //   if (requiresConfirmation(validation)) {
  //     const confirmMessage = getConfirmationMessage(validation, 'status update')
  //     if (!window.confirm(confirmMessage)) {
  //       return
  //     }
  //   }

  //   try {
  //     if (bulkStatusUpdate) {
  //       // Use only valid lead IDs
  //       const leadIdsToUpdate = validation.validLeadIds.length > 0 ? validation.validLeadIds : selectedLeadIds
  //       await bulkStatusUpdate(leadIdsToUpdate, status)
        
  //       // Show success notification with status details
  //       const result: BulkOperationResult = {
  //         operation: 'statusUpdate',
  //         totalCount: leadIdsToUpdate.length,
  //         successCount: leadIdsToUpdate.length,
  //         operationData: { status }
  //       }
  //       bulkNotification.showBulkSuccess(result)
        
  //       clearSelection()
  //       // fetchLeads?.()
  //     }
  //   } catch (error) {
  //     const result: BulkOperationResult = {
  //       operation: 'statusUpdate',
  //       totalCount: selectedLeadIds.length,
  //       operationData: { status }
  //     }
  //     bulkNotification.showBulkError(result, error instanceof Error ? error.message : undefined)
  //   }
  // }, [selectedLeadIds, leads, bulkStatusUpdate, clearSelection, t, bulkNotification])

  // const handleBulkAssign = useCallback(async (assigneeId: string): Promise<void> => {
  //   if (selectedLeadIds.length === 0) {
  //     toast.error(t('leads.messages.noLeadsSelected', 'No leads selected'))
  //     return
  //   }

  //   const assignedTo = assigneeId ? parseInt(assigneeId) : 0
  //   const isUnassign = assignedTo === 0

  //   // Get selected leads for validation
  //   const selectedLeads = leads.filter(lead => selectedLeadIds.includes(lead.id))
    
  //   // Validate the operation
  //   const validationContext: ValidationContext = {
  //     operation: isUnassign ? 'unassign' : 'assign',
  //     leads: selectedLeads,
  //     operationData: { assigneeId: assignedTo },
  //     userPermissions: ['leads:assign'] // In a real app, get from auth context
  //   }
    
  //   const validation = validateBulkOperation(validationContext)
    
  //   // Handle validation errors
  //   if (!validation.isValid) {
  //     toast.error(`Validation failed: ${validation.errors.join(', ')}`)
  //     return
  //   }
    
  //   // Show confirmation if there are warnings
  //   if (requiresConfirmation(validation)) {
  //     const confirmMessage = getConfirmationMessage(validation, isUnassign ? 'unassignment' : 'assignment')
  //     if (!window.confirm(confirmMessage)) {
  //       return
  //     }
  //   }

  //   try {
  //     // Use only valid lead IDs
  //     const leadIdsToAssign = validation.validLeadIds.length > 0 ? validation.validLeadIds : selectedLeadIds
      
  //     if (assignedTo > 0 && bulkAssignLeads) {
  //       await bulkAssignLeads(leadIdsToAssign, assignedTo)
  //     } else if (bulkUpdateLeads) {
  //       // Handle unassignment by using bulk update
  //       await bulkUpdateLeads(leadIdsToAssign, { assignedTo: null })
  //     }
      
  //     // Show success notification with assignment details
  //     const result: BulkOperationResult = {
  //       operation: isUnassign ? 'unassign' : 'assign',
  //       totalCount: leadIdsToAssign.length,
  //       successCount: leadIdsToAssign.length,
  //       operationData: { 
  //         assigneeName: isUnassign ? 'unassigned' : `User ${assignedTo}`
  //       }
  //     }
  //     bulkNotification.showBulkSuccess(result)
      
  //     clearSelection()
  //     // fetchLeads?.()
  //   } catch (error) {
  //     const result: BulkOperationResult = {
  //       operation: 'assign',
  //       totalCount: selectedLeadIds.length
  //     }
  //     bulkNotification.showBulkError(result, error instanceof Error ? error.message : undefined)
  //   }
  // }, [selectedLeadIds, leads, bulkAssignLeads, bulkUpdateLeads, clearSelection, t, bulkNotification])

  // Legacy bulk action handler for backward compatibility
  // const handleBulkAction = useCallback(async (action: string, data?: any) => {
  //   try {
  //     switch (action) {
  //       case 'update-status':
  //         if (data?.status) {
  //           await handleBulkStatusUpdate(data.status as string)
  //         }
  //         break
          
  //       case 'assign':
  //         if (data?.assigneeId !== undefined) {
  //           await handleBulkAssign(data.assigneeId)
  //         }
  //         break
          
  //       case 'delete':
  //         await handleBulkDelete()
  //         break
          
  //       case 'export':
  //         // Handle export functionality
  //         toast(t('common.featureComingSoon', 'Export functionality coming soon'))
  //         break
          
  //       default:
  //         toast.error(t('common.unknownAction', 'Unknown action'))
  //     }
  //   } catch (error) {
  //     // Error handling is already done in individual methods
  //     console.error('Bulk action failed:', error)
  //   }
  // }, [handleBulkStatusUpdate, handleBulkAssign, handleBulkDelete, t])

  return {
    // Modal state
    modalState,
    selectedLead,
    openAddModal,
    openEditModal,
    openViewDrawer,
    openDeleteDialog,
    openExportModal,
    openImportModal,
    closeAllModals,
    
    // Selection state
    selectedLeadIds,
    selectLead,
    deselectLead,
    selectAllLeads,
    clearSelection,
    toggleLeadSelection,
    
    // Operation handlers
    handleLeadCreated,
    handleLeadUpdated,
    handleLeadDeleted,
    // handleBulkAction,
    
    // Direct bulk operation handlers
    // handleBulkDelete,
    // handleBulkStatusUpdate,
    // handleBulkAssign
  }
}