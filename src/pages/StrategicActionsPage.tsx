import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ClipboardList, Search, Loader2, ArrowUp, User } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import TenantDashboardService, { type Activity, type DashboardRange } from '@/services/tenant-dashboard-service';
import { cn } from '@/lib/utils';
import { useDebounce } from '@/hooks/useDebounce';
import { DatePicker } from '@/components/ui/DatePicker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { useAuthStore } from '@/store';
import LeadsService from '@/services/leads-service';
import { NoDataAvailable } from '@/components/ui/NoDataAvailable';
import GradientArrowLeft from '@/components/ui/GradientArrowLeft';

// Skeleton loader that mimics the card-based layout
const ActionsSkeleton = () => (
  <div className="space-y-3">
    {Array.from({ length: 10 }).map((_, index) => (
      <Card key={index}>
        <CardContent className="p-4">
          <div className="flex items-start space-x-4">
            <div className="mt-1 w-3 h-3 rounded-full bg-gray-300 dark:bg-gray-700 animate-pulse" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 bg-gray-300 dark:bg-gray-700 rounded animate-pulse" />
              <div className="h-4 w-full bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
            </div>
            <div className="h-4 w-1/6 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
          </div>
        </CardContent>
      </Card>
    ))}
  </div>
);

// An activity item rendered inside a Card
const ActivityItemCard = ({ activity, index }: { activity: Activity, index: number }) => {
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
    <Card key={activity.id}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3 flex-1">
            <div className={cn("mt-1.5 w-2 h-2 rounded-full flex-shrink-0", dotColor)} />
            <div className="flex-1">
              <p className="text-sm font-semibold text-foreground">{title}</p>
              <p className="text-sm text-muted-foreground">{description}</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground whitespace-nowrap flex-shrink-0 ml-2">{activity.timeAgo}</p>
        </div>
      </CardContent>
    </Card>
  );
};


export default function StrategicActionsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { t } = useTranslation('modules');
  const isViewAllMode = searchParams.get('viewAll') === 'true';

  // State management
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = isViewAllMode ? 20 : 5;
  const [hasMore, setHasMore] = useState(true);
  
  // Search and Range state
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  const [range] = useState<DashboardRange>(() => {
    const paramRange = searchParams.get('range') as DashboardRange | null;
    return paramRange || 'YEAR'; // Default to YEAR if no range param provided
  });
  const [fromDate, setFromDate] = useState<Date | null>(null);
  const [toDate, setToDate] = useState<Date | null>(null);
  const [performedBy, setPerformedBy] = useState<number | 'all' | undefined>('all');

  const [leadUsers, setLeadUsers] = useState<{ id: number; username: string }[]>([]);
  const { user } = useAuthStore();

  // Infinite scroll observer ref
  const observerTarget = useRef<HTMLDivElement>(null);

  // Scroll to top button state
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Check if any filters are applied
  const isFiltered = () => {
    return (
      debouncedSearchTerm.trim() !== '' ||
      fromDate !== null ||
      toDate !== null ||
      (performedBy !== 'all' && performedBy !== undefined)
    );
  };

  // Function to fetch lead users
  const fetchLeadUsers = async () => {
    try {
      const users = await LeadsService.getLeadUsers();
      setLeadUsers(users);
    } catch (err) {
      // Fallback to an empty array
      setLeadUsers([]);
    }
  };

  const scrollToTop = () => {
    const mainScrollContainer = document.querySelector('main.flex-1.relative.overflow-y-auto.focus\\:outline-none');
    if (mainScrollContainer) {
      mainScrollContainer.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Scroll to top on page load
  useEffect(() => {
    const mainScrollContainer = document.querySelector('main.flex-1.relative.overflow-y-auto.focus\\:outline-none');
    if (mainScrollContainer) {
      mainScrollContainer.scrollTop = 0;
    } else {
      window.scrollTo(0, 0);
    }
  }, []);

  useEffect(() => {
    const mainScrollContainer = document.querySelector('main.flex-1.relative.overflow-y-auto.focus\\:outline-none');
    const targetElement = mainScrollContainer || window;
    
    const handleScroll = () => {
      const scrollPosition = mainScrollContainer ? mainScrollContainer.scrollTop : window.scrollY;
      setShowScrollTop(scrollPosition > 200);
    };

    targetElement.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      targetElement.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Fetch lead users on component mount
  useEffect(() => {
    if (user) {
      fetchLeadUsers();
    }
  }, [user]);

  const loadActivities = useCallback(async (isInitialLoadCall = false, pageToLoad = 0) => {
    try {
      if (isInitialLoadCall) {
        setIsLoading(true);
      } else {
        setIsLoadingMore(true);
      }
      setError(null);

      const response = await TenantDashboardService.getLatestActivity(
        range,
        isViewAllMode,
        pageToLoad,
        pageSize,
        debouncedSearchTerm,
        fromDate?.toISOString(),
        toDate?.toISOString(),
        performedBy && typeof performedBy === 'number' ? performedBy : undefined
      );
      const responseData = response.data;
      if (responseData && Array.isArray(responseData.activities)) {
        const newActivities = responseData.activities;

        if (isInitialLoadCall) {
          setActivities(newActivities);
        } else {
          setActivities(prev => [...prev, ...newActivities]);
        }

        const hasNextPage = responseData.currentPage < responseData.totalPages - 1;
        setHasMore(hasNextPage);
        setCurrentPage(responseData.currentPage);

      } else {
        throw new Error("Invalid data format received from server.");
      }
    } catch (err) {
      setError('Failed to load strategic actions. Please try again.');
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
      if (isInitialLoadCall) {
        setIsInitialLoad(false);
      }
    }
  }, [range, isViewAllMode, pageSize, debouncedSearchTerm, fromDate, toDate, performedBy]);

  const loadMoreActivities = useCallback(() => {
    if (!isLoadingMore && hasMore && !isLoading) {
      const nextPage = currentPage + 1;
      loadActivities(false, nextPage);
    }
  }, [currentPage, hasMore, isLoadingMore, isLoading, loadActivities]);

  // Initial load and re-fetch on filter change
  useEffect(() => {
    setActivities([]);
    loadActivities(true, 0);
  }, [isViewAllMode, range, debouncedSearchTerm, fromDate, toDate, performedBy, loadActivities]);

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore && !isLoading) {
          loadMoreActivities();
        }
      },
      { threshold: 0.1, rootMargin: '100px' }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [hasMore, isLoadingMore, isLoading, loadMoreActivities]);

  const handleViewAllToggle = () => {
    const newViewAll = !isViewAllMode;
    setSearchParams({ viewAll: String(newViewAll), range });
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header with Search */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold gradient-text">{t('strategicActions.title')}</h1>
          <p className="text-muted-foreground">{t('strategicActions.description')}</p>
        </div>
        <div className="flex justify-end">
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="group p-0 h-auto hover:bg-transparent"
          >
            <div className="flex items-center gap-1">
              <GradientArrowLeft className="h-6 w-6" />
              <span className="text-sm font-medium bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent group-hover:from-blue-600 group-hover:to-purple-700 transition-colors">
                Back
              </span>
            </div>
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="w-full sm:w-96 relative flex-shrink-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={t('strategicActions.searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 h-9"
          />
        </div>
        <div className="flex flex-wrap gap-3 w-full sm:w-auto">
          <div className="w-full sm:w-48">
            <DatePicker value={fromDate} onChange={setFromDate} placeholder={t('strategicActions.fromDatePlaceholder')} />
          </div>
          <div className="w-full sm:w-48">
            <DatePicker value={toDate} onChange={setToDate} placeholder={t('strategicActions.toDatePlaceholder')} />
          </div>
          <div className="w-full sm:w-[180px]">
            <Select onValueChange={(value) => setPerformedBy(value === 'all' ? 'all' : Number(value))}>
              <SelectTrigger className="w-full h-9">
                <User className="w-4 h-4 mr-2" />
                <SelectValue placeholder={t('strategicActions.performedByPlaceholder')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('strategicActions.allUsers')}</SelectItem>
                {leadUsers.map(user => (
                  <SelectItem key={user.id} value={String(user.id)}>{user.username}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="space-y-3">
        {isLoading && isInitialLoad ? (
          <ActionsSkeleton />
        ) : error ? (
          <Card>
            <CardContent className="p-8 text-center text-red-500">
              {error}
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Show loading indicator when loading new data due to filter changes (not initial load or infinite scroll) */}
            {isLoading && !isInitialLoad && !isLoadingMore && (
              <div className="flex items-center justify-center py-8">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span className="text-sm">{t('strategicActions.loadingActivities')}</span>
                </div>
              </div>
            )}
            {activities.length > 0 ? (
              <>
                {activities.map((activity, index) => (
                  <ActivityItemCard key={activity.id} activity={activity} index={index} />
                ))}
              </>
            ) : (
              <div className="py-12 text-center">
                <div className="mx-auto w-24 h-24 rounded-full bg-muted flex items-center justify-center mb-4">
                  <ClipboardList className="w-12 h-12 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {isFiltered()
                    ? t('strategicActions.noMatchingActivitiesTitle')
                    : t('strategicActions.noActivitiesTitle')}
                </h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  {isFiltered()
                    ? t('strategicActions.noMatchingActivitiesDescription')
                    : t('strategicActions.noActivitiesDescription')}
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Infinite scroll trigger */}
      {!isLoading && hasMore && (
        <div ref={observerTarget} className="h-20 flex items-center justify-center">
          {isLoadingMore && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-sm">{t('strategicActions.loadingMoreActions')}</span>
            </div>
          )}
        </div>
      )}

      {/* Scroll to Top Button */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-10 right-10 z-50 bg-transparent border border-border rounded-full p-3 shadow-lg hover:bg-accent transition-all animate-fade-in group"
        >
          <ArrowUp className="w-6 h-6" />
          <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gradient-card text-sm text-foreground px-3 py-2  rounded-md shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap mb-3">
            {t('strategicActions.scrollToTop')}
          </span>
        </button>
      )}
    </div>
  );
};