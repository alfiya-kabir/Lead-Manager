import type { LeadStatus, FollowUpStage, UserRole } from '@/types'

// Status label mappings
export const STATUS_LABELS: Record<LeadStatus, string> = {
  'new': 'New',
  'contacted': 'Contacted',
  'qualified': 'Qualified',
  'proposal': 'Proposal',
  'negotiation': 'Negotiation',
  'closed-won': 'Closed Won',
  'closed-lost': 'Closed Lost',
  'nurturing': 'Nurturing'
}

// Follow-up stage label mappings
export const FOLLOW_UP_STAGE_LABELS: Record<FollowUpStage, string> = {
  'initial-contact': 'Initial Contact',
  'information-gathering': 'Information Gathering',
  'proposal-discussion': 'Proposal Discussion',
  'decision-making': 'Decision Making',
  'post-sale': 'Post Sale'
}

// User role label mappings
export const USER_ROLE_LABELS: Record<UserRole, string> = {
  'admin': 'Administrator',
  'manager': 'Manager',
  'agent': 'Agent',
  'viewer': 'Viewer',
  'PLATFORM_ADMIN': 'Platform Administrator',
  'TENANT_ADMIN': 'Tenant Administrator',
  'TENANT_USER': 'Tenant User',
  'SUPER_ADMIN': 'Super Administrator',
  'TEMPLATE_DESIGNER': 'Template Designer',
  'PLATFORM_SUPPORT': 'Platform Support',
  'DEPARTMENT_MANAGER': 'Department Manager',
  'MARKETING_TEAM': 'Marketing Team'
}

// Campaign type label mappings
export const CAMPAIGN_TYPE_LABELS: Record<string, string> = {
  'email': 'Email Campaign',
  'social': 'Social Media',
  'ppc': 'Pay-Per-Click',
  'content': 'Content Marketing',
  'event': 'Event Marketing',
  'referral': 'Referral Program'
}

// Interaction type label mappings
export const INTERACTION_TYPE_LABELS: Record<string, string> = {
  'call': 'Phone Call',
  'email': 'Email',
  'meeting': 'Meeting',
  'note': 'Note',
  'task': 'Task'
}

// Utility functions for formatting
export const formatStatus = (status: LeadStatus): string => {
  return STATUS_LABELS[status] || status
}

export const formatFollowUpStage = (stage: FollowUpStage): string => {
  return FOLLOW_UP_STAGE_LABELS[stage] || stage
}

export const formatUserRole = (role: UserRole): string => {
  return USER_ROLE_LABELS[role] || role
}

export const formatCampaignType = (type: string): string => {
  return CAMPAIGN_TYPE_LABELS[type] || type
}

export const formatInteractionType = (type: string): string => {
  return INTERACTION_TYPE_LABELS[type] || type
}

// Phone number formatting
export const formatPhoneNumber = (phone: string): string => {
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`
  }
  return phone
}

// Date formatting - initail code, not using
// export const formatDate = (dateString: string): string => {
//   const date = new Date(dateString)
//   return date.toLocaleDateString('en-US', {
//     year: 'numeric',
//     month: 'short',
//     day: 'numeric'
//   })
// }

// export const formatDateTime = (dateString: string): string => {
//   const date = new Date(dateString)
//   return date.toLocaleDateString('en-US', {
//     year: 'numeric',
//     month: 'short',
//     day: 'numeric',
//     hour: '2-digit',
//     minute: '2-digit'
//   })
// }

// Currency formatting
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount)
}

// Score formatting
export const formatScore = (score: number): string => {
  return `${Math.round(score)}/100`
}

// Name formatting
export const formatFullName = (firstName: string, lastName: string): string => {
  return `${firstName} ${lastName}`.trim()
}

// Email formatting (mask for privacy in some contexts)
export const maskEmail = (email: string): string => {
  const [username, domain] = email.split('@')
  if (username.length <= 2) return email
  return `${username.slice(0, 2)}***@${domain}`
}

// Truncate text with ellipsis
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text
  return `${text.slice(0, maxLength)}...`
}

// Convert camelCase to Title Case
export const camelToTitle = (camelCase: string): string => {
  return camelCase
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, str => str.toUpperCase())
    .trim()
}

// Format percentage
export const formatPercentage = (value: number, decimals: number = 1): string => {
  return `${value.toFixed(decimals)}%`
}

// Format large numbers
export const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`
  }
  return num.toString()
}

// User mapping for assignedTo fields
const USER_EMAIL_TO_NAME_MAP: Record<string, string> = {
  'john.smith@school.edu': 'John Smith',
  'sarah.johnson@school.edu': 'Sarah Johnson',
  'mike.davis@school.edu': 'Mike Davis',
  'emily.brown@school.edu': 'Emily Brown',
  'david.wilson@school.edu': 'David Wilson'
}


// Format assigned user email or ID to display name
export const formatAssignedUser = (emailOrId: string | number | undefined): string => {
  if (!emailOrId) return 'Unassigned'

  // Always treat the input as string
  const key = String(emailOrId)

  // Check if it's in your lookup map
  if (USER_EMAIL_TO_NAME_MAP[key]) {
    return USER_EMAIL_TO_NAME_MAP[key]
  }

  // If it's an email, format nicely
  if (key.includes('@')) {
    return key
      .split('@')[0]                // take before "@"
      .replace('.', ' ')            // replace "." with space
      .replace(/\b\w/g, l => l.toUpperCase()) // capitalize words
  }

  // Otherwise just return the string (e.g., number ID)
  return key
}
