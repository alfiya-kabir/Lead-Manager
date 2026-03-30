/**
 * Tenant Dashboard Service
 * Handles API calls related to tenant dashboard data
 */

import { apiClient } from '@/lib/api-client';
import { handleApiError } from '@/lib/api-client';

// Type definitions for tenant dashboard card response
export interface TenantDashboardCard {
  title: string;
  value: number;
  average: number;
}

export interface TenantDashboardCardsData {
  period: string;
  totalLeads: TenantDashboardCard;
  newLeads: TenantDashboardCard;
  conversionRate: TenantDashboardCard;
  salesVelocity: TenantDashboardCard;
}

export interface TenantDashboardCardsResponse {
  success: boolean;
  message?: string;
  data: TenantDashboardCardsData;
}

// Type definitions for latest activity response
export interface Activity {
  id: number;
  activity: string;
  action: string;
  timeAgo: string;
}

export interface LatestActivityData {
  activities: Activity[];
  viewAll: boolean;
  hasNext?: boolean;
  currentPage: number;
  totalPages: number;
}

export interface LatestActivityResponse {
  success: boolean;
  message?: string;
  data: LatestActivityData;
}

// Type definitions for heatmap response
export interface HeatMapHourValue {
  hr: number;
  value: number;
}

export interface HeatMapDayData {
  x: string; // Day of the week
  y: HeatMapHourValue[]; // Array of hour-value pairs
}

export interface HeatMapData {
  range: string;
  xLabel: string;
  yLabel: string;
  cells: HeatMapDayData[];
}

export interface HeatMapResponse {
  success: boolean;
  message?: string;
  data: HeatMapData;
}

// Type definition for lead aging timeline data
export interface LeadAgingData {
  startDay: number;
  leadName: string;
  daysOpen: number;
  endDay: number;
  status: string;
}

export interface LeadAgingResponse {
  data: {
    data: LeadAgingData[];
    yAxisValues: string[];
  };
  success: boolean;
  message?: string;
}

export interface FunnelStage {
  stage: string;
  count: number;
  dropPercentage: number;
  conversionPercentage: number;
  avgDaysInStage: number;
}

export interface FunnelData {
  range: string;
  stages: FunnelStage[];
}

export interface LeadSourcePerformanceItem {
  totalLeadCount: number;
  sourceType: string;
}

export interface LeadSourcePerformanceData {
  isRangeSwitch: boolean;
  data: LeadSourcePerformanceItem[];
}

// Type definitions for top lead sources response
export interface LeadSourceTrend {
  value: number;
  type: 'increase' | 'decrease';
}

export interface LeadSourceMetadata {
  description: string;
}

export interface TopLeadSource {
  id: string;
  label: string;
  value: number;
  percentage: number;
  color: string;
  trend: LeadSourceTrend;
  metadata: LeadSourceMetadata;
}

export interface TopLeadSourcesData {
  totalLeads: number;
  range: string;
  isRangeSwitch: boolean;
  sources: TopLeadSource[];
}

export interface TopLeadSourcesResponse {
  success: boolean;
  message?: string;
  data: TopLeadSourcesData;
}

// Type for the range parameter
export type DashboardRange = 'MONTH' | 'YEAR' | 'QUARTER' | 'WEEK';
export type HeatmapRange = 'THIS WEEK' | 'PREVIOUS WEEK';

class TenantDashboardService {
  /**
   * Fetches dashboard card data for the tenant
   * @param range The time range for the data (MONTH, YEAR, QUARTER, WEEK)
   * @returns TenantDashboardCardsResponse
   */
  async getDashboardCards(range: DashboardRange = 'YEAR'): Promise<TenantDashboardCardsResponse> {
    try {
      const response = await apiClient.get<TenantDashboardCardsData>(
        `/api/v1/tenants/dashboard/cards?range=${range}`
      );
      
      if (!response.success) {
        throw new Error(response.message || 'Failed to fetch dashboard cards data');
      }
      
      return response;
    } catch (error) {
      const errorMessage = handleApiError(error as any);
      throw new Error(errorMessage);
    }
  }

  /**
   * Fetches the latest activities for the tenant dashboard
   * @param viewAll Fetch all activities for the last month if true
   * @returns LatestActivityResponse
   */
  async getLatestActivity(
    range: DashboardRange = 'YEAR',
    viewAll = false,
    page?: number,
    size?: number,
    search?: string,
    fromDate?: string,
    toDate?: string,
    performedBy?: number,
  ): Promise<LatestActivityResponse> {
    try {
      const params = new URLSearchParams({
        range,
        viewAll: String(viewAll),
      });

      if (page !== undefined && size !== undefined) {
        params.append('page', String(page));
        params.append('size', String(size));
      }
      if (search) {
        params.append('search', search);
      }
      if (fromDate) {
        params.append('fromDate', fromDate);
      }
      if (toDate) {
        params.append('toDate', toDate);
      }
      if (performedBy) {
        params.append('performedBy', String(performedBy));
      }

      const url = `/api/v1/tenants/dashboard/latest-activity?${params.toString()}`;
      const response = await apiClient.get<LatestActivityData>(url);

      if (!response.success) {
        throw new Error(response.message || 'Failed to fetch latest activities');
      }

      return response;
    } catch (error) {
      const errorMessage = handleApiError(error as any);
      throw new Error(errorMessage);
    }
  }

  /**
   * Fetches lead activity heatmap data for the tenant
   * @param range The time range for the data (only WEEK is supported)
   * @returns HeatMapResponse
   */
  async getLeadActivityHeatmap(range: HeatmapRange = 'THIS WEEK'): Promise<HeatMapResponse> {
    try {
      const response = await apiClient.get<HeatMapData>(
        `/api/v1/tenants/dashboard/lead-activity-heatmap?range=${range}`
      );
      
      if (!response.success) {
        throw new Error(response.message || 'Failed to fetch heatmap data');
      }
      
      return response;
    } catch (error) {
      const errorMessage = handleApiError(error as any);
      throw new Error(errorMessage);
    }
  }

  /**
   * Fetches lead aging timeline data for the tenant
   * @param range The time range for the data (default is MONTH)
   * @returns LeadAgingResponse
   */
  async getLeadAgingTimeline(range: DashboardRange = 'YEAR'): Promise<LeadAgingResponse> {
    try {
      const response = await apiClient.get<{
        data: LeadAgingData[];
        yAxisValues: string[];
      }>(
        `/api/v1/tenants/dashboard/lead-aging-timeline?period=${range}`
      );
      
      if (!response.success) {
        throw new Error(response.message || 'Failed to fetch lead aging timeline data');
      }
      
      return {
        data: response.data,
        success: response.success,
        message: response.message
      };
    } catch (error) {
      const errorMessage = handleApiError(error as any);
      throw new Error(errorMessage);
    }
  }

  /**
   * Fetches sales pipeline funnel data for the tenant
   * @param range The time range for the data (default is MONTH)
   * @returns FunnelResponse
   */
  async getSalesPipelineFunnel(range: DashboardRange = 'YEAR'): Promise<{ success: boolean; data?: FunnelData; message?: string }> {
    try {
      return await apiClient.get<FunnelData>(
        `/api/v1/tenants/dashboard/funnel?range=${range}`
      );
    } catch (error) {
      const errorMessage = handleApiError(error as any);
      throw new Error(errorMessage);
    }
  }

  /**
   * Fetches lead source performance data for the tenant
   * @param range The time range for the data (default is MONTH)
   * @returns ApiResponse with lead source performance data
   */
  async getLeadSourcePerformance(range: DashboardRange = 'YEAR'): Promise<{ success: boolean; data?: LeadSourcePerformanceData; message?: string }> {
    try {
      return await apiClient.get<LeadSourcePerformanceData>(
        `/api/v1/tenants/dashboard/bar-chart/lead-source-performance?range=${range}`
      );
    } catch (error) {
      const errorMessage = handleApiError(error as any);
      throw new Error(errorMessage);
    }
  }

  /**
   * Fetches top lead sources data for the tenant
   * @param range The time range for the data (default is MONTH)
   * @returns TopLeadSourcesResponse
   */
  async getTopLeadSources(range: DashboardRange = 'YEAR'): Promise<TopLeadSourcesResponse> {
    try {
      return await apiClient.get<TopLeadSourcesData>(
        `/api/v1/tenants/dashboard/pie-chart/lead-source-stats?range=${range}`
      );
    } catch (error) {
      const errorMessage = handleApiError(error as any);
      throw new Error(errorMessage);
    }
}

}

export default new TenantDashboardService();
