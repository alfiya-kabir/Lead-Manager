import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Users,
  UserCheck,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar,
  Phone,
  Mail,
  Target,
  AlertCircle,
  RefreshCw,
  WifiOff,
  BarChart3,
  Download,
  DatabaseBackup,
  ClipboardList,
  Database,
  ExternalLink,
  Plus
} from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent, Button, Skeleton, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui'
import { DateRangePicker, type DateRange } from '@/components/ui/DateRangePicker'
import { LineChart, BarChart, PieChart, DonutChart } from '@/components/charts'
import { BarChartComponent } from '@/components/charts/BarChartComponent'
import { cn } from '@/lib/utils'
import { useAuthStore, useLanguageStore } from '@/store'
import DashboardService, { type FunnelStageData } from '@/services/dashboard-service'
import TenantDashboardService, { type TenantDashboardCardsData, type Activity, type LeadAgingResponse } from '@/services/tenant-dashboard-service'
import { ProgressChart } from '@/components/charts/ProgressChart'
import type { HeatMapResponse } from '@/services/tenant-dashboard-service'
import { ErrorCard } from '@/components/common/ErrorCard'
import { useToast } from '@/contexts/ToastContext';
import { LeadFormContainer } from '@/pages/LeadsManagement/leadCreation/LeadFormContainer';
import GradientArrowLeft from '@/components/ui/GradientArrowLeft';
import { capitalizeFirstLetter } from '@/utils/stringUtils';


const DashboardSkeleton: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header Skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64 mt-2" />
        </div>
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-32" />
        </div>
      </div>

      {/* Key Metrics Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index} className="p-4">
            <div className="flex items-center gap-4">
              <Skeleton className="flex-shrink-0 w-12 h-12 rounded-xl" />
              <div className="min-w-0 flex-1">
                <div className="text-sm text-muted-foreground">
                  <Skeleton className="h-4 w-20" />
                </div>
                <div className="text-2xl font-bold text-foreground">
                  <Skeleton className="h-7 w-12" />
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Charts Section Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-48" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-[300px] w-full" />
            </CardContent>
          </Card>
        </div>
        <div>
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-32" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-[300px] w-full" />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Lead Aging Timeline Skeleton */}
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-56" />
        </CardHeader>
        <CardContent>
                    <div className="space-y-4 max-h-96 overflow-y-auto">            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center space-x-3">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-8 w-full" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Heatmap Skeleton */}
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-72" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[300px] w-full" />
        </CardContent>
      </Card>

      {/* Lead Source Performance Skeleton */}
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-64" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[300px] w-full" />
        </CardContent>
      </Card>

      {/* Strategic Actions Skeleton */}
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent>
          <div className="space-y-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-start justify-between p-3">
                <div className="flex items-start space-x-3 flex-1">
                  <Skeleton className="h-2 w-2 rounded-full mt-1.5" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-4 w-64" />
                  </div>
                </div>
                <Skeleton className="h-4 w-20" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};


export function TenantDashboard({ user: propUser }: { user?: any } = {}) {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { t } = useTranslation('modules');
  const { success } = useToast();
  const [isCreatingLead, setIsCreatingLead] = useState(false);

  // Initialize dateRange from URL parameter or default to 'week'
  const initialPeriod = searchParams.get('range')?.toLowerCase() || 'week';
  const [dateRange, setDateRange] = useState<DateRange>({ period: initialPeriod as any });
  const [salesPipelineData, setSalesPipelineData] = useState<FunnelStageData[]>([]);
  const [dashboardCards, setDashboardCards] = useState<any | null>(null);
  const [cardsLoading, setCardsLoading] = useState(false);
  const [heatmapData, setHeatmapData] = useState<HeatMapResponse | null>(null);
  const [heatmapLoading, setHeatmapLoading] = useState(false);
  const [heatmapRange, setHeatmapRange] = useState<"THIS_WEEK" | "PREVIOUS_WEEK">('THIS_WEEK');

  const [leadAgingData, setLeadAgingData] = useState<LeadAgingResponse['data'] | null>(null);
  const [leadAgingLoading, setLeadAgingLoading] = useState(false);

  const [leadSourcePerformanceData, setLeadSourcePerformanceData] = useState<any[]>([]);
  const [leadSourcePerformanceLoading, setLeadSourcePerformanceLoading] = useState(false);

  const [topLeadSourcesData, setTopLeadSourcesData] = useState<any[]>([]);
  const [topLeadSourcesLoading, setTopLeadSourcesLoading] = useState(false);

  const [salesPipelineFunnelData, setSalesPipelineFunnelData] = useState<any[]>([]);
  const [salesPipelineFunnelLoading, setSalesPipelineFunnelLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  // Activities state
  const [activities, setActivities] = useState<Activity[]>([]);
  const [activitiesLoading, setActivitiesLoading] = useState(false);
  const [viewAllActivities, setViewAllActivities] = useState(false);

  const { user } = useAuthStore();
  const storeLanguage = useLanguageStore(state => state.language);

  const handleLeadCreated = () => {
    setIsCreatingLead(false);
    // Remove the createLead parameter from the URL
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.delete('createLead');
    setSearchParams(newSearchParams, { replace: true });
    success('Lead created successfully');
    loadAllData();
  };

  const handleCancelCreate = () => {
    setIsCreatingLead(false);
    // Remove the createLead parameter from the URL
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.delete('createLead');
    setSearchParams(newSearchParams, { replace: true });
  };
  
  const loadHeatmapData = async () => {
    try {
      setHeatmapLoading(true);
      // Convert underscore format to space format for API call
      const apiRange = heatmapRange === 'THIS_WEEK' ? 'THIS_WEEK' : 'PREVIOUS_WEEK';
      const heatmapResult = await TenantDashboardService.getLeadActivityHeatmap(apiRange as any);
      setHeatmapData(heatmapResult);
    } catch (err) {
    } finally {
      setHeatmapLoading(false);
    }
  };

  const loadAllData = async () => {
    // Set the full page refresh state to trigger skeleton loading
    setIsRefreshing(true);
    if (!isInitialLoad) {
        // for refreshes, we can set individual loaders
        setCardsLoading(true);
        setHeatmapLoading(true);
        setLeadAgingLoading(true);
        setLeadSourcePerformanceLoading(true);
        setTopLeadSourcesLoading(true);
        setSalesPipelineFunnelLoading(true);
        setActivitiesLoading(true); // Add this for strategic activities
    }
    try {
      setDashboardError(null);
      const rangeParam = dateRange.period?.toUpperCase() as 'MONTH' | 'YEAR' | 'QUARTER' | 'WEEK' || 'YEAR';

      // Load main dashboard data
      const [
        salesPipelineResult,
        dashboardCardsResult,
        //heatmapResult, // We'll load heatmap separately
        leadAgingResult,
        leadSourcePerformanceResult,
        topLeadSourcesResult,
        // analytics data is handled by useAnalytics hook, which is triggered by its own dependencies
      ] = await Promise.all([
        TenantDashboardService.getSalesPipelineFunnel(rangeParam),
        TenantDashboardService.getDashboardCards(rangeParam),
        //TenantDashboardService.getLeadActivityHeatmap(rangeParam), // We'll load heatmap separately
        TenantDashboardService.getLeadAgingTimeline(rangeParam),
        TenantDashboardService.getLeadSourcePerformance(rangeParam),
        TenantDashboardService.getTopLeadSources(rangeParam),
      ]);

      // Load heatmap separately with its own range
      // await loadHeatmapData();

      // ... process results (activities now loaded separately to avoid double calls)
      if (salesPipelineResult.success && salesPipelineResult.data) {
        const responseWithNestedData = salesPipelineResult as any;
        const stages = responseWithNestedData?.data?.data?.stages || [];
        setSalesPipelineFunnelData(stages);
      }
      setDashboardCards(dashboardCardsResult.data || dashboardCardsResult.data);
      // Heatmap data is loaded separately in loadHeatmapData
      if (leadAgingResult.success && leadAgingResult.data) {
        setLeadAgingData(leadAgingResult.data);
      }
      if (leadSourcePerformanceResult.success && leadSourcePerformanceResult.data) {
        const actualData = leadSourcePerformanceResult.data.data || [];
        const transformedData = actualData.map((item: any) => ({
          name: item.sourceType,
          displayLabel: item.sourceType,
          value: item.totalLeadCount,
          originalSourceType: item.sourceType,
        }));
        setLeadSourcePerformanceData(transformedData);
      }
      if (topLeadSourcesResult.success && topLeadSourcesResult.data && topLeadSourcesResult.data.sources) {
        const transformedData = topLeadSourcesResult.data.sources.map((source: any) => ({
          id: source.id,
          label: source.label,
          value: source.value,
          percentage: source.percentage,
          color: source.color,
          trend: source.trend,
          metadata: source.metadata
        }));
        setTopLeadSourcesData(transformedData);
      }

    } catch (err) {
      setDashboardError("Failed to load dashboard. Please try again.");
    } finally {
      // Only set isInitialLoad to false on initial load, not on refresh
      if (isInitialLoad) {
        setIsInitialLoad(false);
      }
      setIsRefreshing(false);
      setCardsLoading(false);
      // Do not set heatmapLoading to false here since it's handled in loadHeatmapData
      setLeadAgingLoading(false);
      setLeadSourcePerformanceLoading(false);
      setTopLeadSourcesLoading(false);
      setSalesPipelineFunnelLoading(false);
      setActivitiesLoading(false); // Add this to clear the activities loading state
    }
}

useEffect(() => {
  loadAllData();
}, [dateRange]);

// Load heatmap when heatmap range or main date range changes
useEffect(() => {
  loadHeatmapData();
}, [heatmapRange, dateRange]);

  // Update URL parameter when dateRange changes
  useEffect(() => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('range', dateRange.period?.toUpperCase() || 'WEEK');
    setSearchParams(newParams, { replace: true });
  }, [dateRange, setSearchParams, searchParams]);

  // Load activities separately for toggle functionality
  const loadActivities = async () => {
    setActivitiesLoading(true);
    try {
      const rangeParam = dateRange.period?.toUpperCase() as 'MONTH' | 'YEAR' | 'QUARTER' | 'WEEK' || 'YEAR';
      const activitiesResult = await TenantDashboardService.getLatestActivity(rangeParam, viewAllActivities); // Use only range and viewAll for dashboard
      if (activitiesResult && activitiesResult.data && Array.isArray(activitiesResult.data.activities)) {
        setActivities(activitiesResult.data.activities);
      }
    } catch (err) {
    } finally {
      setActivitiesLoading(false);
    }
  };

  useEffect(() => {
    loadActivities();
  }, [viewAllActivities, dateRange]); // Load activities when either viewAllActivities or dateRange changes

  useEffect(() => {
    if (searchParams.get('createLead') === 'true') {
      setIsCreatingLead(true);
    } else if (location.hash === '#strategic-actions') {
      setTimeout(() => {
        const element = document.getElementById('strategic-actions');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100); // A small delay ensures the dashboard has rendered
    }
  }, [location, searchParams]);

  // Watch for language changes and reload dashboard data
  useEffect(() => {
    const loadDashboardData = async () => {
      if (!isInitialLoad) { // Only reload if not the initial load
        loadAllData();
        loadHeatmapData(); // Also reload the heatmap data separately
      }
    };

    loadDashboardData();
  }, [storeLanguage]);

  // Handle 'View Activity Log' button click
  const handleViewAllActivities = () => {
    setViewAllActivities(prev => !prev);
  };



  // Handle refresh button click
  const handleRefresh = async () => {
    loadAllData();
    loadHeatmapData();
  }

  // Handle date range change
  const handleDateRangeChange = async (newRange: DateRange) => {
    setDateRange(newRange)
    // The URL will be automatically updated by the useEffect that watches dateRange
  }

  const MetricCard = ({
    title,
    value,
    description, // Primary description, e.g., "Leads to Opportunities"
    changeValue, // The actual change value, e.g., "+2.1%"
    changeType = 'positive',
    changeDescription, // Description for the change, e.g., "vs last month"
    icon: Icon,
    valueSize = 'large', // Default to 'large', can be 'small' for pie-chart like styling
    iconBg = 'bg-violet-50 dark:bg-violet-900/20', // Default background color for icon container (matching Leads Management)
    iconColor = 'text-violet-600' // Default text color for icon (matching Leads Management)
  }: {
    title: string
    value: string | number
    description?: string
    changeValue?: string
    changeType?: 'positive' | 'negative' | 'neutral'
    changeDescription?: string
    icon: React.ComponentType<{ className?: string }>
    valueSize?: 'large' | 'small'
    iconBg?: string
    iconColor?: string
  }) => (
    <Card className="glass-card p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
            <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl ${iconBg}`}>
              <Icon className={`w-6 h-6 ${iconColor}`} />
        </div>
          </div>
          {valueSize === 'small' ? (
            <h3 className="font-semibold text-foreground truncate text-sm mb-1">{value}</h3>
          ) : (
            <div className="text-2xl font-bold text-foreground">
              {value}
            </div>
          )}
          <p className="text-xs text-gray-500 dark:text-gray-500 mb-3">{description}</p>
          
          <div className="flex items-center space-x-2">
            <div className="flex items-center">
              {changeType === 'positive' ? (
                <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400 mr-1" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-600 dark:text-red-400 mr-1" />
              )}
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                {changeValue}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  )

  if (isCreatingLead) {
    return (
      <div className="w-full">
        <div className="mb-4 flex justify-end">
          <Button
            variant="ghost"
            onClick={() => {
              handleCancelCreate();}}
            className="group h-auto p-0 hover:bg-transparent"
          >
            <div className="flex items-center gap-1">
              <GradientArrowLeft className="h-6 w-6" />
              <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-sm font-medium text-transparent transition-colors group-hover:from-blue-600 group-hover:to-purple-700">
                {t('label.back', 'Back')}
              </span>
            </div>
          </Button>
        </div>
        <LeadFormContainer
          onLeadCreated={handleLeadCreated}
          onCancel={handleCancelCreate}
        />
      </div>
    );
  }

  if (isInitialLoad || isRefreshing) {
    return <DashboardSkeleton />;
  }

  if (dashboardError) {
    return (
      <ErrorCard
        title="Dashboard Error"
        message={dashboardError}
        buttonText="Try Again"
        onAction={loadAllData}
        Icon={Database}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-2xl font-bold tracking-tight">
            Welcome {user?.username ? capitalizeFirstLetter(user.username) : ''} !
          </h1>
          <p className="mt-1 text-muted-foreground">
            <span className="font-semibold">{t('dashboard.title')}</span> - {t('dashboard.subtitle')}
          </p>
          {/* Data source indicator */}
          <div className="flex items-center mt-2 space-x-2">
            <div className="flex items-center space-x-1 text-xs px-2 py-1 rounded-full bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              <span>Live Data</span>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <DateRangePicker
            value={dateRange}
            onChange={handleDateRangeChange}
          />
          <Button
            variant="outline"
            size="default"
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw className={cn("w-4 h-4 mr-2", isRefreshing && "animate-spin")} />
            {isRefreshing ? t('dashboard.refreshing') : t('dashboard.refresh')}
          </Button>
          {/* <Button size="default" onClick={() => setIsCreatingLead(true)}>
            <Users className="w-4 mr-2" />
            {t('leads.createLead')}
          </Button> */}
           <Button onClick={() => {
             setIsCreatingLead(true);
             navigate('?createLead=true', { replace: true });
           }} variant="default">
                      <Plus className="mr-2 h-4 w-4" />
                      {t('leads.createLead')}
                    </Button>
        </div>
      </div>



      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cardsLoading ? (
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
          // Real metrics data from API
          <>
            <MetricCard
              title={dashboardCards?.data?.totalLeads?.title || t('dashboard.totalLeads')}
              value={dashboardCards?.data?.totalLeads?.value?.toLocaleString() || '0'}
              changeValue={dashboardCards?.data?.totalLeads?.changePercent || t('dashboard.changePercent')}
              changeType={dashboardCards?.data?.totalLeads?.increased ? 'positive' : 'negative'}
              icon={Users}
              description={dashboardCards?.data?.totalLeads?.subtitle || t('dashboard.leadsInPeriod')}
              changeDescription=""
              iconBg="bg-violet-50 dark:bg-violet-900/20"
              iconColor="text-violet-600"
            />
            <MetricCard
              title={dashboardCards?.data?.newLeads?.title || t('dashboard.newLeads')}
              value={dashboardCards?.data?.newLeads?.value?.toLocaleString() || '0'}
              changeValue={dashboardCards?.data?.newLeads?.changePercent || t('dashboard.changePercent')}
              changeType={dashboardCards?.data?.newLeads?.increased ? 'positive' : 'negative'}
              icon={UserCheck}
              description={dashboardCards?.data?.newLeads?.subtitle || t('dashboard.newLeadsAdded')}
              changeDescription=""
              iconBg="bg-green-50 dark:bg-green-900/20"
              iconColor="text-green-600"
            />
            <MetricCard
              title={dashboardCards?.data?.conversionRate?.title || t('dashboard.conversionRate')}
              value={dashboardCards?.data?.conversionRate?.value ? `${dashboardCards?.data?.conversionRate?.value}%` : '0%'}
              changeValue={dashboardCards?.data?.conversionRate?.changePercent || t('dashboard.changePercent')}
              changeType={dashboardCards?.data?.conversionRate?.increased ? 'positive' : 'negative'}
              icon={DollarSign}
              description={dashboardCards?.data?.conversionRate?.subtitle || t('dashboard.leadsToOpportunities')}
              changeDescription=""
            />
            <MetricCard
              title={dashboardCards?.data?.salesVelocity?.title || t('dashboard.salesVelocity')}
              value={dashboardCards?.data?.salesVelocity?.value || '0'}
              changeValue={dashboardCards?.data?.salesVelocity?.changePercent || t('dashboard.changePercent')}
              changeType={dashboardCards?.data?.salesVelocity?.increased ? 'positive' : 'negative'}
              icon={Target}
              description={dashboardCards?.data?.salesVelocity?.subtitle || t('dashboard.timeToClose')}
              changeDescription=""
              iconBg="bg-blue-50 dark:bg-blue-900/20"
              iconColor="text-blue-600"
            />
          </>
        )}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lead Trends Chart */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-xl font-bold tracking-tight">
                <div className="flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  {t('dashboard.salesPipelineFunnel')}
                </div>
                {salesPipelineFunnelLoading && (
                  <RefreshCw className="w-4 h-4 animate-spin text-gray-400" />
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[700px] overflow-y-auto">
              {salesPipelineFunnelLoading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="animate-pulse text-gray-500">
                    Loading chart data...
                  </div>
                </div>
              ) : salesPipelineFunnelData && salesPipelineFunnelData.length > 0 ? (
                <ProgressChart data={salesPipelineFunnelData}/>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  No trend data available
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Lead Sources Chart */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-xl font-bold tracking-tight">
                <div className="flex items-center">
                  <Target className="w-5 h-5 mr-2" />
                  {t('dashboard.leadSources')}
                </div>
                {topLeadSourcesLoading && (
                  <RefreshCw className="w-4 h-4 animate-spin text-gray-400" />
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 h-[700px] overflow-y-auto">
                <DonutChart

                  size="md"
                  centerLabel="Total Leads"
                  centerValue={topLeadSourcesData.reduce((sum, item) => sum + item.value, 0).toString()}
                  data={topLeadSourcesData}
                  showTrends={true}
                  interactive={true}
                />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Lead Source Performance Chart */}
      <div className="grid grid-cols-1 gap-6">

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-xl font-bold tracking-tight">
              <div className="flex items-center">
                <BarChart3 className="w-5 h-5 mr-2" />
                {t('dashboard.leadSourcePerformance')}
              </div>
              {leadSourcePerformanceLoading && (
                <RefreshCw className="w-4 h-4 animate-spin text-gray-400" />
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {leadSourcePerformanceLoading ? (
              <div className="h-[300px] flex items-center justify-center">
                <div className="animate-pulse text-gray-500">
                  Loading chart data...
                </div>
              </div>
            ) : leadSourcePerformanceData && leadSourcePerformanceData.length > 0 ? (
              <BarChartComponent
                data={leadSourcePerformanceData}
                xAxisKey="name"
                yAxisKey="value"
                dataKey="value"
                height={300}
                labelFormatter={(value) => {
                  // Find the item in data that matches the value and return its displayLabel
                  const item = leadSourcePerformanceData.find(d => d.name === value);
                  return item ? item.displayLabel || item.name : value;
                }}
                valueFormatter={(value) => value.toString()}
                className="mt-4"
              />
            ) : (
              <div className="h-[300px] flex items-center justify-center text-gray-500">
                No lead source performance data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Lead Aging Timeline and Strategic Actions in same row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lead Aging Timeline */}
        <Card>
  <CardHeader>
    <CardTitle className="flex items-center justify-between bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-xl font-bold tracking-tight">
      <div className="flex items-center">
        <Calendar className="w-5 h-5 mr-2" />
        {t('dashboard.leadAgingTimeline')}
      </div>
      {leadAgingLoading && (
        <RefreshCw className="w-4 h-4 animate-spin text-gray-400" />
      )}
    </CardTitle>
  </CardHeader>
  <CardContent>
  <div className="space-y-4 max-h-96 overflow-y-auto">
    {leadAgingLoading ? (
      <div className="flex justify-center items-center h-40">
        <RefreshCw className="w-6 h-6 animate-spin text-gray-500" />
      </div>
    ) : leadAgingData?.data && leadAgingData.data.length > 0 ? (
      (() => {
        // 🔹 Extract all daysOpen values
        const allDays = leadAgingData.data.map((lead: any) => lead.daysOpen);
        const maxDays = Math.max(...allDays);
        const minDays = Math.min(...allDays);
        const range = maxDays - minDays || 1;

        return leadAgingData.data.map((lead: any, index: number) => {
          // 🔹 Normalize width between 20% and 100%
          const normalized = (lead.daysOpen - minDays) / range;
          const width = 20 + normalized * 80;
          return (
            <div key={index} className="flex items-center space-x-3 group">
              <div
                className="w-32 text-sm font-medium text-gray-700 dark:text-gray-300 truncate"
                title={`Status: ${lead.status}`}
              >
                {lead.leadName}
              </div>
              <div className="flex-1 relative" title={`Status: ${lead.status}`}>
                <div className="h-8 bg-gray-100 dark:bg-gray-800 rounded flex items-center">
                  <div
                    className="h-full bg-teal-500 rounded flex items-center justify-end px-3 group-hover:bg-teal-600 transition-colors"
                    style={{ width: `${width}%` }}
                  ></div>
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-300 ml-2">
                    {lead.daysOpen} days
                  </span>
                </div>
              </div>
            </div>
          );
        });
      })()
    ) : (
      <div className="text-center py-10 text-gray-500">
        No lead aging data available
      </div>
    )}
  </div>
</CardContent>

</Card>

        {/* Strategic Actions */}
        <Card className="glass-card" id="strategic-actions">
          <CardHeader>
            <CardTitle className="flex items-center justify-between bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-xl font-bold tracking-tight">
              <div className="flex items-center">
                <ClipboardList className="w-5 h-5 mr-2" />
                {t('dashboard.strategicActions')}
              </div>
              <div className="flex items-center space-x-1">
                {/* <Button variant="ghost" size="sm" onClick={handleViewAllActivities} disabled={activitiesLoading}>View All</Button> */}
                {activities.length > 0 && (
                  <Button variant="ghost" size="icon" onClick={() => navigate(`/strategic-actions?range=${dateRange.period?.toUpperCase()}&viewAll=true`)} title={t('dashboard.showMore')}>
                    <ExternalLink className="h-5 w-5" />
                  </Button>
                )}
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={cn("space-y-5", viewAllActivities && "max-h-96 overflow-y-auto pr-2")}>
              {activitiesLoading ? (
                <div className="flex justify-center items-center h-40">
                  <RefreshCw className="w-6 h-6 animate-spin text-gray-500" />
                </div>
              ) : activities.length > 0 ? (
                activities.map((activity, index) => {
                  const dotColors = ['bg-green-500', 'bg-blue-500', 'bg-yellow-500', 'bg-purple-500', 'bg-pink-500'];
                  const dotColor = dotColors[index % dotColors.length];
                  let title = activity.activity;
                  let description = activity.action;
                  const separatorIndex = activity.activity.search(/ is | from | by /);
                  if (separatorIndex !== -1) {
                    title = activity.activity.substring(0, separatorIndex);
                    description = activity.activity.substring(separatorIndex);
                  } else if (activity.activity.includes(':')) {
                    const parts = activity.activity.split(':');
                    title = parts[0];
                    description = parts.slice(1).join(':').trim();
                  }

                  return (
                    <div key={activity.id} className="flex items-start justify-between p-3 rounded-lg hover:bg-white/30 transition-colors">
                      <div className="flex items-start space-x-3 flex-1">
                        <div className={cn("mt-1.5 w-2 h-2 rounded-full flex-shrink-0", dotColor)} />
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{title}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
                        </div>
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap flex-shrink-0 ml-2">{activity.timeAgo}</p>
                    </div>
                  )
                })
              ) : (
                <div className="text-center py-10 text-gray-500">
                  No recent activities found.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lead Activity Heatmap */}
      <div className="flex items-center justify-between">
            <div>
              <h1 className="bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-xl font-bold tracking-tight">{t('dashboard.heatmapTitle')}</h1>
              <p className="text-muted-foreground">{t('dashboard.heatmapSubtitle')}</p>
            </div>
            <div className="flex items-center space-x-3">
              <Select value={heatmapRange} onValueChange={(value) => setHeatmapRange(value as 'THIS_WEEK' | 'PREVIOUS_WEEK')}>
                <SelectTrigger className="w-[160px]" disabled={heatmapLoading}>
                  <Calendar className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="THIS_WEEK">{t('dashboard.thisWeek')}</SelectItem>
                  <SelectItem value="PREVIOUS_WEEK">{t('dashboard.previousWeek')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
      </div>
      <div className="grid grid-cols-1 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-xl font-bold tracking-tight">
              <div className="flex items-center">

              </div>
            </CardTitle>
          </CardHeader>

          <CardContent>
            <div className="overflow-x-auto">
              <div className="flex flex-col items-center">
                {heatmapLoading ? (
                  <div className="h-[300px] w-full flex items-center justify-center">
                    <div className="animate-pulse text-gray-500">
                      Loading heatmap data...
                    </div>
                  </div>
                ) : heatmapData ? (
                  <>
                    <div className="flex">
                      {/* Day labels */}
                      <div className="w-16 flex flex-col space-y-1 text-sm font-medium text-gray-600 dark:text-gray-400">
                        {heatmapData.data?.cells?.map((dayData) => (
                          <div key={dayData.x} className="h-8 flex items-center justify-end pr-2">
                            {dayData.x}
                          </div>
                        ))}
                      </div>

                      {/* Collect all unique hours from the API response */}
                      {(() => {
                        // Extract all unique hours across all days
                        const allHoursSet = new Set<number>();
                        heatmapData.data.cells.forEach(dayData => {
                          dayData.y.forEach(hourData => {
                            allHoursSet.add(hourData.hr);
                          });
                        });
                        const allHours = Array.from(allHoursSet).sort((a, b) => a - b); // Sort hours in ascending order

                        return (
                          <div>
                            {/* Heatmap cells */}
                            <div className="flex flex-col space-y-1">
                              {heatmapData.data.cells.map((dayData) => {
                                // For each day, get values for all unique hours
                                const hourValues = allHours.map(hour => {
                                  const hourData = dayData.y.find(h => h.hr === hour);
                                  return hourData ? hourData.value : 0; // Use 0 if no data for this hour on this day
                                });
                                
                                // Calculate max value across all days for intensity scaling
                                const allValues = heatmapData.data.cells.flatMap(day => day.y.map(hour => hour.value));
                                const maxValue = allValues.length > 0 ? Math.max(...allValues) : 1;
                                
                                return (
                                  <div key={dayData.x} className="flex">
                                    {hourValues.map((value, hourIndex) => {
                                      const intensity = maxValue > 0 ? value / maxValue : 0;

                                      let bgColorClass = 'bg-gray-100 dark:bg-gray-800'; // Default for empty cells
                                      let textColorClass = 'text-transparent';

                                      if (intensity > 0.66) {
                                        bgColorClass = 'bg-blue-700 dark:bg-blue-500';
                                        textColorClass = 'text-white';
                                      } else if (intensity > 0.33) {
                                        bgColorClass = 'bg-blue-400 dark:bg-blue-700';
                                        textColorClass = 'text-white';
                                      } else if (intensity > 0) {
                                        bgColorClass = 'bg-blue-200 dark:bg-blue-900';
                                        textColorClass = 'text-blue-800 dark:text-blue-300';
                                      }

                                      return (
                                        <div
                                          key={`${dayData.x}-${allHours[hourIndex]}`}
                                          className={cn(
                                            "w-8 h-8 rounded-sm flex items-center justify-center text-[10px] border border-gray-200 dark:border-gray-700",
                                            bgColorClass
                                          )}
                                          title={`${value} activities on ${dayData.x} at ${allHours[hourIndex]}:00`}
                                        >
                                          <span className={textColorClass}>
                                            {value > 0 ? value : ''}
                                          </span>
                                        </div>
                                      );
                                    })}
                                  </div>
                                );
                              })}
                            </div>
                            
                            {/* Hour labels aligned below the heatmap */}
                            <div className="mt-2">
                              <div className="flex">
                                {allHours.map((hour) => (
                                  <div
                                    key={hour}
                                    className="w-8 text-center text-[10px] text-gray-500 mt-1"
                                  >
                                    {hour}
                                  </div>
                                ))}
                              </div>
                              <div className="text-xs text-gray-600 dark:text-gray-400 mt-1 text-center">
                                {t('dashboard.hourOfDay')}
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    {/* Color Scale */}
                    <div className="mt-4 flex items-center space-x-4">
                      <div className="flex items-center space-x-1">
                        <div className="w-3 h-3 rounded bg-blue-200 dark:bg-blue-900 border border-gray-200 dark:border-gray-700"></div>
                        <span className="text-xs text-gray-500">Low</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <div className="w-3 h-3 rounded bg-blue-400 dark:bg-blue-700 border border-gray-200 dark:border-gray-700"></div>
                        <span className="text-xs text-gray-500">Medium</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <div className="w-3 h-3 rounded bg-blue-700 dark:bg-blue-500 border border-gray-200 dark:border-gray-700"></div>
                        <span className="text-xs text-gray-500">High</span>
                      </div>
                    </div>

                    {/* Insights */}
                    <div className="mt-3 text-xs text-gray-500 text-center">
                      💡 <b>{t('dashboard.insightsTitle')}:</b> {t('dashboard.insightsText')}
                    </div>
                  </>
                ) : (
                  <div className="h-[300px] w-full flex items-center justify-center text-gray-500">
                    No heatmap data available
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default TenantDashboard;