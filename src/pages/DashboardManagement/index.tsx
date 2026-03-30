import { useAuthStore } from '@/store/auth-store';
import { TenantDashboard } from './TenantDashboard';
import PlatformAdminDashboard from './PlatformAdminDashboard';

/**
 * Common Dashboard Component
 * This component renders the appropriate dashboard based on user type
 * Platform users get PlatformAdminDashboard, tenant users get TenantDashboard
 */
export function DashboardManagement() {
  const { user } = useAuthStore();

  // Determine which dashboard to show based on user type
  const isPlatformUser = user?.userType?.toLowerCase().includes('platform');

  // Render the appropriate dashboard based on user type
  if (isPlatformUser) {
    return <PlatformAdminDashboard user={user} />;
  } else {
    return <TenantDashboard user={user} />;
  }
}

