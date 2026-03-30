import { apiClient } from '@/lib/api-client'
import type { ApiResponse } from '@/lib/api-client'


export interface PlatformDashboardResponse {
  uptime: string
  systemHealth: string
  activePlatformUsers: number
  deployedTemplates: number
  totalPlatformUsers: number
  totalTemplates: number
  activeTenants: number
  totalTenants: number
  success: boolean
  message: string
  timestamp: number
}

// Service class for platform dashboard data
export default class PlatformDashboardService {
  private static readonly BASE_PATH = '/api/platform/dashboard'

  /**
   * Get platform dashboard card data
   */
  static async getDashboardCardData(): Promise<PlatformDashboardResponse> {
    const response = await apiClient.get<PlatformDashboardResponse>(`${this.BASE_PATH}/card`)
    return response.data
  }
}