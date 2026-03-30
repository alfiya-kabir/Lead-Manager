/**
 * Lead Capture Form Types
 * Extracted for better module resolution
 */

// LeadCaptureFieldType as a union of string literals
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
  // Real Estate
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

  // E-commerce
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
  | 'FILE_UPLOAD';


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