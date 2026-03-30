import { apiClient, type ApiResponse } from '@/lib/api-client';
import type { Widget, SubscriberPreferences } from '@/types/tenant-preferences-types';

const getWidgets = async (): Promise<ApiResponse<Widget[]>> => {
    return apiClient.get('/api/tenant/subscriber-preferences/lead/widgets');
};

const getPreferences = async (tenantId: number): Promise<ApiResponse<SubscriberPreferences>> => {
    return apiClient.get(`/api/tenant/subscriber-preferences/lead/template?tenantId=${tenantId}`);
};

export const TenantPreferencesService = {
    getWidgets,
    getPreferences
};
