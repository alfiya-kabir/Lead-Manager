/**
 * Platform Admin Dashboard
 * Main dashboard for platform administrators
 */

import { useState, useEffect } from 'react'
import { 
  Building2, 
  FileText, 
  Users, 
  Database, 
  TrendingUp, 
  AlertCircle,
  CheckCircle,
  Clock,
  Plus
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button } from '@/components/ui'
// Simplified imports for working demo
// import { SystemOverviewDashboard } from '@/components/platform-admin/dashboards/SystemOverviewDashboard'
// import { PlatformMetricsCard } from '@/components/platform-admin/dashboards/PlatformMetricsCard'
// import { QuickActionPanel } from '@/components/platform-admin/dashboards/QuickActionPanel'
// import { TenantHealthGrid } from '@/components/platform-admin/tenant-management/TenantHealthGrid'
// import { RecentActivityFeed } from '@/components/platform-admin/activity/RecentActivityFeed'
import { Link } from 'react-router-dom'
import PlatformDashboardService from '@/services/platform-dashboard-service'
import type { AuthUser } from '@/types'
import { capitalizeFirstLetter } from '@/utils/stringUtils'

// Mock data for demo - will be replaced with real API calls
const mockMetrics = {
  totalTenants: 2,
  activeTenants: 0,
  totalTemplates: 2,
  deployedTemplates: 1,
  totalUsers: 4,
  activeUsers: 1,
  systemHealth: 'healthy',
  uptime: '99.8%',
}

const mockTenantHealth = [
  { id: 1, name: 'Beacon International Public School', status: 'healthy', leads: 1, users: 0 },
  { id: 2, name: 'Unity International Public School', status: 'warning', leads: 1, users: 0 },
  // { id: 3, name: 'Tech Solutions Inc', status: 'healthy', leads: 2100, users: 12 },
  // { id: 4, name: 'Green Valley Academy', status: 'healthy', leads: 750, users: 6 },
]

export const PlatformAdminDashboard = ({ user }: { user: AuthUser | null }) => {
  const [isLoading, setIsLoading] = useState(true)
  const [metrics, setMetrics] = useState(mockMetrics)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await PlatformDashboardService.getDashboardCardData(); 
        if (response) {
         // Update the metrics with data from API
          setMetrics(prev => ({
            ...prev,
            totalTenants: response.totalTenants,
            activeTenants: response.activeTenants,
            totalTemplates: response.totalTemplates,
            deployedTemplates: response.deployedTemplates,
            totalUsers: response.totalPlatformUsers,
            activeUsers: response.activePlatformUsers,
            uptime: response.uptime,
            systemHealth: response.systemHealth,
          }));
        }
      } catch (error) {
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Welcome {user?.username ? capitalizeFirstLetter(user.username) : ''} !
          </h1>
          <p className="text-muted-foreground">
            <span className="font-semibold">Platform Dashboard</span> - Monitor and manage your multi-tenant lead management platform
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="default">
            <Database className="mr-2 h-4 w-4" />
            Export Report
          </Button>
          <Button size="default">
            <Plus className="mr-2 h-4 w-4" />
            Quick Actions
          </Button>
        </div>
      </div>

      {/* System Status Banner */}
      <div className="flex items-center space-x-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
        <CheckCircle className="h-5 w-5 text-green-600" />
        <div className="flex-1">
          <p className="text-sm font-medium text-green-800 dark:text-green-300">
            All Systems Operational
          </p>
          <p className="text-xs text-green-600 dark:text-green-400">
            Uptime: {metrics.uptime} | Last updated: {new Date().toLocaleTimeString()}
          </p>
        </div>
      </div>

      {/* Key Metrics - Simplified Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {isLoading ? (
          // Loading skeleton for metrics
          Array.from({ length: 4 }).map((_, index) => (
            <Card key={index} className="animate-pulse">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24 mb-2"></div>
                    <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-16 mb-2"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
                  </div>
                  <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          // Real metrics data
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Tenants</CardTitle>
                <Building2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics.totalTenants}</div>
                <p className="text-xs text-muted-foreground">
                  {metrics.activeTenants} active
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Templates</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics.totalTemplates}</div>
                <p className="text-xs text-muted-foreground">
                  {metrics.deployedTemplates} deployed
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Platform Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics.totalUsers}</div>
                <p className="text-xs text-muted-foreground">
                  {metrics.activeUsers} active
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">System Health</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold capitalize">{metrics.systemHealth}</div>
                <p className="text-xs text-muted-foreground">
                  {metrics.uptime} uptime
                </p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Main Content Grid - Simplified */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* System Overview */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>System Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <TrendingUp className="mx-auto h-12 w-12 mb-4" />
                <p>System overview charts will be displayed here</p>
                <p className="text-xs mt-2">Connected to {metrics.totalTenants} tenants with {metrics.totalUsers} users</p>
              </div>
            </CardContent>
          </Card>

          {/* Tenant Health Grid */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle>Tenant Health Status</CardTitle>
              <Link to="/admin/tenants">
                <Button variant="outline" size="sm">
                  View All
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockTenantHealth.map((tenant) => (
                  <div key={tenant.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{tenant.name}</p>
                      <p className="text-sm text-muted-foreground">{tenant.leads} leads • {tenant.users} users</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      {tenant.status === 'healthy' ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-amber-500" />
                      )}
                      <span className={`text-xs px-2 py-1 rounded ${
                        tenant.status === 'healthy' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {tenant.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Link to="/admin/templates">
                  <Button variant="outline" size="sm" className="w-full justify-start mb-2">
                    <FileText className="mr-2 h-4 w-4" />
                    Manage Templates
                  </Button>
                </Link>
                <Link to="/admin/tenants">
                  <Button variant="outline" size="sm" className="w-full justify-start mb-2">
                    <Building2 className="mr-2 h-4 w-4" />
                    Manage Tenants
                  </Button>
                </Link>
                <Link to="/admin/users">
                  <Button variant="outline" size="sm" className="w-full justify-start mb-2">
                    <Users className="mr-2 h-4 w-4" />
                    Manage Users
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full" />
                  <span>New tenant "Beacon International Public School" created</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  <span>Template "Education v2.0" deployed</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full" />
                  <span>2 new users registered</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* System Alerts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <AlertCircle className="mr-2 h-4 w-4 text-amber-500" />
                System Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center space-x-2 text-sm">
                  <Clock className="h-3 w-3 text-muted-foreground" />
                  <span className="text-muted-foreground">
                    Scheduled maintenance in 2 days
                  </span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <AlertCircle className="h-3 w-3 text-amber-500" />
                  <span className="text-muted-foreground">
                    High CPU usage on DB-2
                  </span>
                </div>
                <Button variant="ghost" size="sm" className="w-full mt-2">
                  View All Alerts
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default PlatformAdminDashboard;