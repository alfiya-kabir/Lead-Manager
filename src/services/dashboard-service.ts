import { apiClient } from '@/lib/api-client';

// Matches what your chart expects
export interface FunnelStageData {
  stage: string;
  count: number;
  value: number;
  percentage: number;
  color: string;
  dropoffRate?: number;
  avgTimeInStage?: number;
}

class DashboardService {
  async getSalesPipelineData(): Promise<FunnelStageData[]> {
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    // In a real app, you'd use:
    // return apiClient.get('/dashboard/sales-pipeline');

    // Dummy mock data (in FunnelStageData shape)
    return [
      {
        stage: 'New Leads',
        count: 2356,
        value: 2.1 * 1_000_000, // convert millions to actual
        avgTimeInStage: 2,
        percentage: 100,
        color: 'bg-blue-500',
      },
      {
        stage: 'Qualified',
        count: 892,
        value: 1.8 * 1_000_000,
        avgTimeInStage: 5,
        percentage: 72,
        color: 'bg-green-500',
        dropoffRate: ((1245 - 892) / 1245) * 100,
      },
      {
        stage: 'Proposal',
        count: 341,
        value: 1.2 * 1_000_000,
        avgTimeInStage: 12,
        percentage: 27.4,
        color: 'bg-yellow-400',
        dropoffRate: ((892 - 341) / 892) * 100,
      },
      {
        stage: 'Negotiation',
        count: 156,
        value: 0.89 * 1_000_000,
        avgTimeInStage: 18,
        percentage: 12.5,
        color: 'bg-orange-500',
        dropoffRate: ((341 - 156) / 341) * 100,
      },
      {
        stage: 'Closed Won',
        count: 89,
        value: 534000,
        percentage: 7.1,
        color: 'bg-emerald-500',
        dropoffRate: 43.0,
        avgTimeInStage: 3,
      },
    ];
  }
}

export default new DashboardService();
