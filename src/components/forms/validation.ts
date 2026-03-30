import { z } from 'zod'
import type { LeadStatus } from '@/types'

// Phone number validation regex (international format)
const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/

// Reference data validation schemas
export const referenceDataValueSchema = z.object({
  id: z.union([z.string(), z.number()]),
  name: z.string(),
  itemKey: z.string().optional()
})

export const hierarchicalReferenceDataSchema = z.object({
  hierarchical: z.literal(true),
  selections: z.array(z.union([z.string(), z.number()])),
  items: z.array(referenceDataValueSchema),
  primary: z.union([z.string(), z.number()]),
  primaryItem: referenceDataValueSchema,
  path: z.array(z.string())
})

// Flexible reference data field schema - can be ID, object, or hierarchical
export const referenceFieldValueSchema = z.union([
  z.string(),
  z.number(),
  referenceDataValueSchema,
  hierarchicalReferenceDataSchema,
  z.null()
])

// Lead validation schema matching backend requirements
export const leadValidationSchema = z.object({
  firstName: z
    .string()
    .min(1, 'leads.validation.required')
    .max(50, 'leads.validation.maxLength')
    .trim(),
  
  lastName: z
    .string()
    .min(1, 'leads.validation.required')
    .max(50, 'leads.validation.maxLength')
    .trim(),
  
  email: z
    .string()
    .min(1, 'leads.validation.required')
    .email('leads.validation.email')
    .max(100, 'leads.validation.maxLength')
    .trim()
    .toLowerCase(),
  
  phone: z
    .string()
    .optional()
    .refine((val) => !val || phoneRegex.test(val), {
      message: 'leads.validation.phone'
    }),
  
  source: z
    .string()
    .max(100, 'leads.validation.maxLength')
    .optional(),
  
  status: z.enum([
    'new',
    'contacted', 
    'qualified',
    'proposal',
    'negotiation',
    'closed-won',
    'closed-lost',
    'nurturing'
  ]).refine(val => !!val, {
    message: 'leads.validation.invalidStatus'
  }),

  
  score: z
    .number()
    .min(0, 'leads.validation.scoreMin')
    .max(100, 'leads.validation.scoreMax')
    .optional()
    .refine((val) => typeof val === 'number', {
    message: 'leads.validation.scoreNumber',
  }),
  
  assignedTo: z
    .number()
    .positive('leads.validation.assignedToPositive')
    .optional(),
  
  customFields: z
    .record(z.string(), z.string()).optional()

})

// Infer TypeScript type from schema
export type LeadFormData = z.infer<typeof leadValidationSchema>

// Create lead schema (for create mode)
export const createLeadSchema = leadValidationSchema

// Update lead schema (for edit mode - all fields optional except required ones)
export const updateLeadSchema = leadValidationSchema.partial({
  firstName: true,
  lastName: true,
  email: true,
  status: true
})

// Custom field validation schema for dynamic fields
export const customFieldSchema = z.object({
  key: z
    .string()
    .min(1, 'leads.validation.required')
    .max(50, 'leads.validation.maxLength')
    .regex(/^[a-zA-Z][a-zA-Z0-9_]*$/, 'leads.validation.customFieldKey'),
  
  value: z
    .string()
    .max(500, 'leads.validation.maxLength')
})

// Status options for select field
export const statusOptions = [
  { value: 'new', label: 'leads.status.new' },
  { value: 'contacted', label: 'leads.status.contacted' },
  { value: 'qualified', label: 'leads.status.qualified' },
  { value: 'proposal', label: 'leads.status.proposal' },
  { value: 'negotiation', label: 'leads.status.negotiation' },
  { value: 'closed-won', label: 'leads.status.closedWon' },
  { value: 'closed-lost', label: 'leads.status.closedLost' },
  { value: 'nurturing', label: 'leads.status.nurturing' }
] as const

// Common lead sources (can be extended from backend)
export const sourceOptions = [
  { value: 'website', label: 'leads.source.website' },
  { value: 'referral', label: 'leads.source.referral' },
  { value: 'social-media', label: 'leads.source.socialMedia' },
  { value: 'email-campaign', label: 'leads.source.emailCampaign' },
  { value: 'phone-call', label: 'leads.source.phoneCall' },
  { value: 'trade-show', label: 'leads.source.tradeShow' },
  { value: 'advertisement', label: 'leads.source.advertisement' },
  { value: 'partner', label: 'leads.source.partner' },
  { value: 'other', label: 'leads.source.other' }
] as const

// Validation helper functions
export const validatePhoneNumber = (phone: string): boolean => {
  return phoneRegex.test(phone)
}

export const validateLeadScore = (score: number): boolean => {
  return score >= 0 && score <= 100
}

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Dynamic validation schema generator for template fields
export const generateDynamicValidationSchema = (fields: Array<{
  key: string
  type: string
  required?: boolean
  validation?: Record<string, any>
  referenceDataKey?: string
  options?: any[]
}>) => {
  const schemaFields: Record<string, z.ZodTypeAny> = {}

  fields.forEach(field => {
    let fieldSchema: z.ZodTypeAny

    switch (field.type.toLowerCase()) {
      case 'text':
      case 'textarea':
        fieldSchema = z.string()
        if (field.validation?.maxLength) {
          fieldSchema = (fieldSchema as z.ZodString).max(field.validation.maxLength)
        }
        if (field.validation?.minLength) {
          fieldSchema = (fieldSchema as z.ZodString).min(field.validation.minLength)
        }
        if (field.validation?.pattern) {
          fieldSchema = (fieldSchema as z.ZodString).regex(
            new RegExp(field.validation.pattern),
            'Invalid format'
          )
        }
        break

      case 'email':
        fieldSchema = z.string().email('Invalid email format')
        break

      case 'phone':
        fieldSchema = z.string().regex(phoneRegex, 'Invalid phone format')
        break

      case 'number':
        fieldSchema = z.number()
        if (field.validation?.min !== undefined) {
          fieldSchema = (fieldSchema as z.ZodNumber).min(field.validation.min)
        }
        if (field.validation?.max !== undefined) {
          fieldSchema = (fieldSchema as z.ZodNumber).max(field.validation.max)
        }
        break

      case 'date':
        fieldSchema = z.string().refine((val) => {
          if (!val) return true
          const date = new Date(val)
          return !isNaN(date.getTime())
        }, 'Invalid date format')
        break

      case 'checkbox':
        fieldSchema = z.boolean()
        break

      case 'select':
      case 'radio':
        if (field.options?.length) {
          const enumValues = field.options.map((opt: any) => 
            typeof opt === 'string' ? opt : opt.value
          ) as [string, ...string[]]
          fieldSchema = z.enum(enumValues)
        } else {
          fieldSchema = z.string()
        }
        break

      case 'multiselect':
        fieldSchema = z.array(z.string())
        break

      case 'reference_dropdown':
      case 'dropdown':
        if (field.referenceDataKey) {
          fieldSchema = referenceFieldValueSchema
        } else if (field.options?.length) {
          const enumValues = field.options.map((opt: any) => 
            typeof opt === 'string' ? opt : opt.value
          ) as [string, ...string[]]
          fieldSchema = z.enum(enumValues)
        } else {
          fieldSchema = z.union([z.string(), z.number()])
        }
        break

      case 'reference_multiselect':
        fieldSchema = z.array(referenceFieldValueSchema)
        break

      case 'hierarchical_dropdown':
        fieldSchema = hierarchicalReferenceDataSchema.refine((data) => {
          // Validate that hierarchical selections make sense
          if (data.selections.length === 0) return false
          if (!data.primary) return false
          if (!data.primaryItem) return false
          return true
        }, 'Invalid hierarchical selection')
        break

      default:
        fieldSchema = z.string()
    }

    // Make optional if not required
    if (!field.required) {
      fieldSchema = fieldSchema.optional()
    }

    schemaFields[field.key] = fieldSchema
  })

  return z.object(schemaFields)
}

// Enhanced validation for hierarchical reference data
export const validateHierarchicalSelection = (
  selections: any[],
  requiredLevels: number = 1
): boolean => {
  if (!Array.isArray(selections)) return false
  if (selections.length < requiredLevels) return false
  
  // Check that each level has a valid selection
  return selections.every(selection => 
    selection && (
      typeof selection === 'string' || 
      typeof selection === 'number' ||
      (typeof selection === 'object' && selection.id)
    )
  )
}

// Validation for reference data values
export const validateReferenceDataValue = (
  value: any,
  categoryKey: string
): boolean => {
  if (!value) return false
  
  // Handle different value formats
  if (typeof value === 'string' || typeof value === 'number') {
    return true
  }
  
  if (typeof value === 'object') {
    // Simple reference data object
    if (value.id && value.name) return true
    
    // Hierarchical reference data object
    if (value.hierarchical && value.primary && value.primaryItem) {
      return validateHierarchicalSelection(value.selections, 1)
    }
  }
  
  return false
}

// Transform form data for API submission with reference data handling
export const transformLeadFormData = (data: LeadFormData) => {
  return {
    ...data,
    email: data.email.toLowerCase().trim(),
    firstName: data.firstName.trim(),
    lastName: data.lastName.trim(),
    phone: data.phone?.trim() || undefined,
    source: data.source?.trim() || undefined,
    customFields: data.customFields && Object.keys(data.customFields).length > 0 
      ? Object.fromEntries(
          Object.entries(data.customFields).map(([key, value]) => [key, String(value)])
        )
      : undefined
  }
}

// Transform template form data with reference data handling
export const transformTemplateFormData = (
  data: Record<string, any>,
  fields: Array<{ key: string; type: string; referenceDataKey?: string }>
): Record<string, any> => {
  const transformed: Record<string, any> = {}
  
  fields.forEach(field => {
    const value = data[field.key]
    if (value === undefined || value === null) return
    
    const fieldType = field.type.toLowerCase()
    
    if (fieldType.includes('reference') || fieldType.includes('hierarchical')) {
      // Handle reference data fields
      if (typeof value === 'object') {
        if (value.hierarchical) {
          // Store hierarchical reference data
          transformed[field.key] = {
            type: 'hierarchical',
            categoryKey: field.referenceDataKey,
            selections: value.selections,
            primary: value.primary,
            primaryName: value.primaryItem?.name,
            path: value.path
          }
        } else if (value.id) {
          // Store simple reference data
          transformed[field.key] = {
            type: 'reference',
            categoryKey: field.referenceDataKey,
            id: value.id,
            name: value.name,
            itemKey: value.itemKey
          }
        }
      } else {
        // Store simple ID reference
        transformed[field.key] = {
          type: 'reference',
          categoryKey: field.referenceDataKey,
          id: value
        }
      }
    } else {
      // Handle standard fields
      if (typeof value === 'string') {
        transformed[field.key] = value.trim()
      } else {
        transformed[field.key] = value
      }
    }
  })
  
  return transformed
}