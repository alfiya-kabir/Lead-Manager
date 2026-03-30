import type { Lead } from '@/types'

export interface ExportRequest {
  format: 'csv' | 'excel' | 'json'
  fields?: string[]
  filters?: any
  leadIds?: number[]
  includeCustomFields?: boolean
}

export interface ExportProgress {
  status: 'pending' | 'processing' | 'completed' | 'failed'
  progress: number
  message: string
  downloadUrl?: string
  error?: string
}

class ExportService {
  private baseUrl = import.meta.env.VITE_API_BASE_URL || 'https://f1ebc1fef674.ngrok-free.app'

  async exportLeads(request: ExportRequest): Promise<{ jobId: string }> {
    const response = await fetch(`${this.baseUrl}/api/leads/export`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
      },
      body: JSON.stringify(request)
    })

    if (!response.ok) {
      throw new Error(`Export failed: ${response.statusText}`)
    }

    return response.json()
  }

  async getExportStatus(jobId: string): Promise<ExportProgress> {
    const response = await fetch(`${this.baseUrl}/api/leads/export/${jobId}/status`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
      }
    })

    if (!response.ok) {
      throw new Error(`Failed to get export status: ${response.statusText}`)
    }

    return response.json()
  }

  async downloadExportFile(jobId: string): Promise<Blob> {
    const response = await fetch(`${this.baseUrl}/api/leads/export/${jobId}/download`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
      }
    })

    if (!response.ok) {
      throw new Error(`Download failed: ${response.statusText}`)
    }

    return response.blob()
  }

  // Client-side export for small datasets
  exportToCsv(leads: Lead[], fields?: string[]): string {
    const selectedFields = fields || [
      'firstName', 'lastName', 'email', 'phone', 'status', 
      'source', 'score', 'assignedTo', 'createdAt'
    ]

    // Create CSV header
    const headers = selectedFields.map(field => this.getFieldLabel(field))
    
    // Create CSV rows
    const rows = leads.map(lead => 
      selectedFields.map(field => this.formatFieldValue(lead, field))
    )

    // Combine headers and rows
    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n')

    return csvContent
  }

  downloadCsvFile(csvContent: string, filename: string): void {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', filename)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    }
  }

  exportToJson(leads: Lead[], fields?: string[]): string {
    if (fields) {
      const filteredLeads = leads.map(lead => {
        const filtered: any = {}
        fields.forEach(field => {
          if (field.includes('.')) {
            // Handle nested fields
            const [parent, child] = field.split('.')
            if (lead[parent as keyof Lead]) {
              filtered[field] = (lead[parent as keyof Lead] as any)?.[child]
            }
          } else {
            filtered[field] = lead[field as keyof Lead]
          }
        })
        return filtered
      })
      return JSON.stringify(filteredLeads, null, 2)
    }
    
    return JSON.stringify(leads, null, 2)
  }

  downloadJsonFile(jsonContent: string, filename: string): void {
    const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' })
    const link = document.createElement('a')
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', filename)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    }
  }

  private getFieldLabel(field: string): string {
    const fieldLabels: Record<string, string> = {
      firstName: 'First Name',
      lastName: 'Last Name',
      email: 'Email',
      phone: 'Phone',
      status: 'Status',
      source: 'Source',
      score: 'Score',
      assignedTo: 'Assigned To',
      createdAt: 'Created Date',
      updatedAt: 'Updated Date',
      'education.currentGrade': 'Current Grade',
      'education.parentName': 'Parent Name',
      'education.studentName': 'Student Name',
      'education.schoolName': 'School Name'
    }
    
    return fieldLabels[field] || field
  }

  private formatFieldValue(lead: Lead, field: string): string {
    if (field.includes('.')) {
      // Handle nested fields
      const [parent, child] = field.split('.')
      const parentValue = lead[parent as keyof Lead] as any
      return parentValue?.[child] || ''
    }

    const value = lead[field as keyof Lead]
    
    if (value === null || value === undefined) {
      return ''
    }

    // Format dates
    if (field.includes('At') || field.includes('Date')) {
      try {
        return new Date(value as string).toLocaleDateString()
      } catch {
        return String(value)
      }
    }

    // Format assigned user
    if (field === 'assignedTo') {
      return value ? `User ${value}` : 'Unassigned'
    }

    return String(value)
  }

  getAvailableFields(): { value: string; label: string; category: string }[] {
    return [
      // Basic Information
      { value: 'firstName', label: 'First Name', category: 'Basic' },
      { value: 'lastName', label: 'Last Name', category: 'Basic' },
      { value: 'email', label: 'Email', category: 'Basic' },
      { value: 'phone', label: 'Phone', category: 'Basic' },
      
      // Lead Details
      { value: 'status', label: 'Status', category: 'Lead Details' },
      { value: 'source', label: 'Source', category: 'Lead Details' },
      { value: 'score', label: 'Score', category: 'Lead Details' },
      { value: 'assignedTo', label: 'Assigned To', category: 'Lead Details' },
      
      // Education Fields
      { value: 'education.currentGrade', label: 'Current Grade', category: 'Education' },
      { value: 'education.parentName', label: 'Parent Name', category: 'Education' },
      { value: 'education.studentName', label: 'Student Name', category: 'Education' },
      { value: 'education.schoolName', label: 'School Name', category: 'Education' },
      
      // Timestamps
      { value: 'createdAt', label: 'Created Date', category: 'Timestamps' },
      { value: 'updatedAt', label: 'Updated Date', category: 'Timestamps' }
    ]
  }
}

export const exportService = new ExportService()
export default exportService