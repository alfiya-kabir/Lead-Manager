/**
 * Validation utilities for bulk operations
 */

import type { Lead } from '@/types'

export interface ValidationRule {
  field: string
  condition: (value: any) => boolean
  message: string
}

export interface BulkOperationValidation {
  isValid: boolean
  errors: string[]
  warnings: string[]
  validLeadIds: number[]
  invalidLeadIds: number[]
}

export interface ValidationContext {
  operation: 'delete' | 'statusUpdate' | 'assign' | 'unassign'
  leads: Lead[]
  operationData?: Record<string, any>
  userPermissions?: string[]
}

/**
 * Validate bulk delete operation
 */
export function validateBulkDelete(context: ValidationContext): BulkOperationValidation {
  const { leads, userPermissions = [] } = context
  const errors: string[] = []
  const warnings: string[] = []
  const validLeadIds: number[] = []
  const invalidLeadIds: number[] = []

  // Check user permissions
  if (!userPermissions.includes('leads:delete') && !userPermissions.includes('leads:manage')) {
    errors.push('You do not have permission to delete leads')
    return {
      isValid: false,
      errors,
      warnings,
      validLeadIds: [],
      invalidLeadIds: leads.map(lead => lead.id)
    }
  }

  leads.forEach(lead => {
    const leadErrors: string[] = []
    const leadWarnings: string[] = []

    // Check if lead is in a deletable state
    if (lead.status === 'closedWon') {
      leadWarnings.push(`Lead ${lead.firstName} ${lead.lastName} is marked as won and should be retained`)
    }

    // Check if lead has important data
    if (lead.score && lead.score > 80) {
      leadWarnings.push(`High-value lead ${lead.firstName} ${lead.lastName} (score: ${lead.score})`)
    }

    // Check if lead is recently created (less than 24 hours)
    const createdAt = new Date(lead.createdAt)
    const now = new Date()
    const hoursDiff = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60)
    
    if (hoursDiff < 24) {
      leadWarnings.push(`Lead ${lead.firstName} ${lead.lastName} was created recently (${Math.round(hoursDiff)} hours ago)`)
    }

    if (leadErrors.length === 0) {
      validLeadIds.push(lead.id)
    } else {
      invalidLeadIds.push(lead.id)
      errors.push(...leadErrors)
    }

    warnings.push(...leadWarnings)
  })

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    validLeadIds,
    invalidLeadIds
  }
}

/**
 * Validate bulk status update operation
 */
export function validateBulkStatusUpdate(context: ValidationContext): BulkOperationValidation {
  const { leads, operationData, userPermissions = [] } = context
  const newStatus = operationData?.status
  const errors: string[] = []
  const warnings: string[] = []
  const validLeadIds: number[] = []
  const invalidLeadIds: number[] = []

  // Check user permissions
  if (!userPermissions.includes('leads:update') && !userPermissions.includes('leads:manage')) {
    errors.push('You do not have permission to update lead status')
    return {
      isValid: false,
      errors,
      warnings,
      validLeadIds: [],
      invalidLeadIds: leads.map(lead => lead.id)
    }
  }

  // Validate new status
  if (!newStatus) {
    errors.push('New status is required')
    return {
      isValid: false,
      errors,
      warnings,
      validLeadIds: [],
      invalidLeadIds: leads.map(lead => lead.id)
    }
  }

  const validStatuses = ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'closedWon', 'closedLost', 'nurturing']
  if (!validStatuses.includes(newStatus)) {
    errors.push(`Invalid status: ${newStatus}`)
    return {
      isValid: false,
      errors,
      warnings,
      validLeadIds: [],
      invalidLeadIds: leads.map(lead => lead.id)
    }
  }

  leads.forEach(lead => {
    const leadErrors: string[] = []
    const leadWarnings: string[] = []

    // Check if status change is valid
    if (lead.status === newStatus) {
      leadWarnings.push(`Lead ${lead.firstName} ${lead.lastName} already has status: ${newStatus}`)
      validLeadIds.push(lead.id) // Still valid, just redundant
      return
    }

    // Check for invalid status transitions
    if (lead.status === 'closedWon' && newStatus !== 'closedLost') {
      leadErrors.push(`Cannot change status from 'Closed Won' to '${newStatus}' for lead ${lead.firstName} ${lead.lastName}`)
    }

    if (lead.status === 'closedLost' && newStatus === 'closedWon') {
      leadWarnings.push(`Changing lead ${lead.firstName} ${lead.lastName} from 'Closed Lost' to 'Closed Won' - please verify this is correct`)
    }

    if (leadErrors.length === 0) {
      validLeadIds.push(lead.id)
    } else {
      invalidLeadIds.push(lead.id)
      errors.push(...leadErrors)
    }

    warnings.push(...leadWarnings)
  })

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    validLeadIds,
    invalidLeadIds
  }
}

/**
 * Validate bulk assignment operation
 */
export function validateBulkAssign(context: ValidationContext): BulkOperationValidation {
  const { leads, operationData, userPermissions = [] } = context
  const assigneeId = operationData?.assigneeId
  const errors: string[] = []
  const warnings: string[] = []
  const validLeadIds: number[] = []
  const invalidLeadIds: number[] = []

  // Check user permissions
  if (!userPermissions.includes('leads:assign') && !userPermissions.includes('leads:manage')) {
    errors.push('You do not have permission to assign leads')
    return {
      isValid: false,
      errors,
      warnings,
      validLeadIds: [],
      invalidLeadIds: leads.map(lead => lead.id)
    }
  }

  // Validate assignee (if not unassigning)
  if (assigneeId && assigneeId !== 0) {
    // In a real app, you would validate that the assignee exists and has appropriate permissions
    // For now, we'll just check it's a positive number
    if (typeof assigneeId !== 'number' || assigneeId <= 0) {
      errors.push('Invalid assignee selected')
      return {
        isValid: false,
        errors,
        warnings,
        validLeadIds: [],
        invalidLeadIds: leads.map(lead => lead.id)
      }
    }
  }

  leads.forEach(lead => {
    const leadWarnings: string[] = []

    // Check if lead is already assigned to the same person
    if (lead.assignedTo === assigneeId) {
      leadWarnings.push(`Lead ${lead.firstName} ${lead.lastName} is already assigned to this user`)
      validLeadIds.push(lead.id) // Still valid, just redundant
      return
    }

    // Check if reassigning from another user
    if (lead.assignedTo && lead.assignedTo !== assigneeId && assigneeId !== 0) {
      leadWarnings.push(`Lead ${lead.firstName} ${lead.lastName} will be reassigned from current assignee`)
    }

    // Check if unassigning an active lead
    if (assigneeId === 0 && lead.status !== 'new' && lead.status !== 'closedLost' && lead.status !== 'closedWon') {
      leadWarnings.push(`Unassigning active lead ${lead.firstName} ${lead.lastName} (status: ${lead.status})`)
    }

    validLeadIds.push(lead.id)
    warnings.push(...leadWarnings)
  })

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    validLeadIds,
    invalidLeadIds
  }
}

/**
 * Main validation function that delegates to specific validators
 */
export function validateBulkOperation(context: ValidationContext): BulkOperationValidation {
  switch (context.operation) {
    case 'delete':
      return validateBulkDelete(context)
    case 'statusUpdate':
      return validateBulkStatusUpdate(context)
    case 'assign':
    case 'unassign':
      return validateBulkAssign(context)
    default:
      return {
        isValid: false,
        errors: [`Unknown operation: ${context.operation}`],
        warnings: [],
        validLeadIds: [],
        invalidLeadIds: context.leads.map(lead => lead.id)
      }
  }
}

/**
 * Check if operation requires confirmation due to warnings
 */
export function requiresConfirmation(validation: BulkOperationValidation): boolean {
  return validation.warnings.length > 0 || validation.invalidLeadIds.length > 0
}

/**
 * Get confirmation message for validation results
 */
export function getConfirmationMessage(validation: BulkOperationValidation, operation: string): string {
  const messages: string[] = []

  if (validation.warnings.length > 0) {
    messages.push(`${validation.warnings.length} warning${validation.warnings.length > 1 ? 's' : ''}:`)
    messages.push(...validation.warnings.slice(0, 3)) // Show first 3 warnings
    if (validation.warnings.length > 3) {
      messages.push(`... and ${validation.warnings.length - 3} more`)
    }
  }

  if (validation.invalidLeadIds.length > 0) {
    messages.push(`${validation.invalidLeadIds.length} lead${validation.invalidLeadIds.length > 1 ? 's' : ''} cannot be processed due to errors.`)
  }

  if (validation.validLeadIds.length !== validation.validLeadIds.length + validation.invalidLeadIds.length) {
    messages.push(`Only ${validation.validLeadIds.length} out of ${validation.validLeadIds.length + validation.invalidLeadIds.length} leads will be processed.`)
  }

  messages.push(`\nDo you want to proceed with the ${operation} operation?`)

  return messages.join('\n')
}