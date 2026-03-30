/**
 * Pipeline Kanban Wrapper Component
 * Handles API fetching, loading states, error handling, and infinite scroll for LeadKanbanBoard
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Users, Loader2, ArrowUp } from 'lucide-react';
import { LeadKanbanBoard, type KanbanColumn, type KanbanLead } from '@/components/kanban/LeadKanbanBoard';
import { MobileKanbanBoard } from '@/components/kanban/MobileKanbanBoard';
import LeadsService from '@/services/leads-service';
import type { Lead, LeadFilters, PipelineStats, StatusMetadata } from '@/types/lead-types';
import { useMobile } from '@/hooks/useMobile';
import { useToast } from '@/contexts/ToastContext';
import MenuContentSkeletonLoader from '@/components/common/MenuContentSkeletonLoader';
import { ErrorCard } from '@/components/common/ErrorCard';
import { NoDataComponent } from '@/components/ui/NoDataComponent';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { useTranslation } from 'react-i18next';

interface PipelineKanbanWrapperProps {
  columns: KanbanColumn[];
  onLeadClick?: (lead: KanbanLead) => void;
  onAddLead?: (stage: string) => void;
  onStatsUpdate?: (stats: PipelineStats | null) => void;
  onMetadataUpdate?: (metadata: StatusMetadata[]) => void;
  className?: string;
  onView: (lead: KanbanLead) => void;
  onHistory: (lead: KanbanLead) => void;
  onDelete: (leadId: number) => void;
}

export const PipelineKanbanWrapper: React.FC<PipelineKanbanWrapperProps> = ({
  columns,
  onLeadClick,
  onAddLead,
  onStatsUpdate,
  onMetadataUpdate,
  className,
  onView,
  onHistory,
  onDelete,
}) => {
  const { isMobile } = useMobile();
  const { success, error: toastError } = useToast();
  const { t } = useTranslation('modules');

  // State management
  const [leads, setLeads] = useState<KanbanLead[]>([]);
  const [columnsLocal, setColumnsLocal] = useState<KanbanColumn[]>(columns);
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<PipelineStats | null>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [moveToConfirm, setMoveToConfirm] = useState<{ leadId: string; fromStage: string; toStage: string } | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(20);
  const [hasMore, setHasMore] = useState(true);

  // Filter state
  const [filters, setFilters] = useState<{
    search?: string;
    assignedTo?: string;
    sort?: string;
    order?: string;
  }>({});

  // Infinite scroll observer ref
  const observerTarget = useRef<HTMLDivElement>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Update columnsLocal when columns prop changes
  useEffect(() => {
    setColumnsLocal(columns);
  }, [columns]);



  const scrollToTop = () => {
    // Target the main scrollable container we found
    const mainScrollContainer = document.querySelector('main.flex-1.relative.overflow-y-auto.focus\\:outline-none');

    if (mainScrollContainer) {
      mainScrollContainer.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Fallback
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Also update your scroll listener to track the correct container:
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

  // Load pipeline leads
  const loadPipelineLeads = async (isInitialLoad = false, pageToLoad = 0, appliedFilters = filters) => {
    try {
      if (isInitialLoad) {
        setIsLoading(true);
      } else {
        setIsLoadingMore(true);
      }
      setError(null);

      const params: LeadFilters = {
        page: pageToLoad,
        size: pageSize,
        ...appliedFilters,
      };

      const response = await LeadsService.getPipelineLeads(params);
      const responseData = response.data || response;

      // Flatten all leads from status-wise arrays into single array
      const allLeads: Lead[] = [];

      if (responseData.content && Array.isArray(responseData.content)) {
        responseData.content.forEach((statusGroup) => {
          if (statusGroup.data && Array.isArray(statusGroup.data)) {
            allLeads.push(...statusGroup.data);
          }
        });
      }

      // Map API leads to KanbanLead format
      const kanbanLeads: KanbanLead[] = allLeads.map(mapLeadToKanbanLead);

      // Append or replace leads based on initial load
      if (isInitialLoad) {
        setLeads(kanbanLeads);
        setCurrentPage(0);
      } else {
        setLeads(prevLeads => {
          const existingLeadIds = new Set(prevLeads.map(l => l.id));
          const newLeads = kanbanLeads.filter(l => !existingLeadIds.has(l.id));
          return [...prevLeads, ...newLeads];
        });
      }

      // Update hasMore and totalLeads based on pagination info
      setHasMore(responseData.hasNext || false);

      // Update stats if cardData is available (only on initial load)
      if (isInitialLoad && responseData.cardData) {
        setStats(responseData.cardData);
        onStatsUpdate?.(responseData.cardData);
      }

      // Update metadata if available
      if (isInitialLoad && responseData.metadata) {
        onMetadataUpdate?.(responseData.metadata);
      }

    } catch (err) {
      setError(t('pipeline.failedLoadLeadsTryAgain'));
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);

      if (isInitialLoad) {
        setIsInitialLoad(false);
      }
    }
  };

  // Load more leads for infinite scroll
  const loadMoreLeads = useCallback(() => {
    if (!isLoadingMore && hasMore && !isLoading) {
      setCurrentPage(prevPage => {
        const nextPage = prevPage + 1;
        loadPipelineLeads(false, nextPage);
        return nextPage;
      });
    }
  }, [hasMore, isLoadingMore, isLoading]);

  // Map API Lead to KanbanLead
  const mapLeadToKanbanLead = (lead: Lead): KanbanLead => {
    return {
      ...lead,
      id: lead.id.toString(),
      firstName: lead.name ? (lead.name.split(' ')[0] || lead.name) : '',
      lastName: lead.name ? (lead.name.split(' ').slice(1).join(' ') || '') : '',
      stage: lead.status || '',
      priority: 'medium',
      dealValue: 0,
      lastActivity: lead.updatedAt || lead.createdAt || '',
      assignedTo: lead.assignedToName || 'Unassigned',
      tags: [],
      score: 0,
      value: 0,
      notes: '',
      customFields: {}
    } as KanbanLead;
  };
  const executeMove = async (leadId: string, fromStage: string, toStage: string) => {
    try {
      await LeadsService.updatePipelineStatus(parseInt(leadId, 10), { status: toStage });
      success(`Lead moved from ${fromStage} to ${toStage}`);
    } catch (err) {
      toastError(t('pipeline.failedMove'));
      // Revert on error
      setLeads(prevLeads =>
        prevLeads.map(lead =>
          lead.id === leadId ? { ...lead, stage: fromStage } : lead
        )
      );
      // Also revert column limit changes on error
      setColumnsLocal(prevColumns =>
        prevColumns.map(column => {
          if (column.id === fromStage && column.limit !== undefined) {
            // Increase limit back in fromStage column
            return { ...column, limit: column.limit + 1 };
          } else if (column.id === toStage && column.limit !== undefined) {
            // Reduce limit back in toStage column
            return { ...column, limit: Math.max(0, column.limit - 1) };
          }
          return column;
        })
      );
    }
  };

  const handleConfirmMove = () => {
    if (moveToConfirm) {
      executeMove(moveToConfirm.leadId, moveToConfirm.fromStage, moveToConfirm.toStage);
    }
    setIsConfirmModalOpen(false);
    setMoveToConfirm(null);
  };

  const handleCancelMove = () => {
    if (moveToConfirm) {
      // Revert the optimistic UI update from dnd-kit
      setLeads(prevLeads =>
        prevLeads.map(lead =>
          lead.id === moveToConfirm.leadId ? { ...lead, stage: moveToConfirm.fromStage } : lead
        )
      );
    }
    setIsConfirmModalOpen(false);
    setMoveToConfirm(null);
  };

  // Handle lead move between stages
  const handleLeadMove = (leadId: string, fromStage: string, toStage: string) => {
    // Optimistically update UI first
    setLeads(prevLeads =>
      prevLeads.map(lead =>
        lead.id === leadId ? { ...lead, stage: toStage } : lead
      )
    );

    // Also optimistically update column limits
    setColumnsLocal(prevColumns =>
      prevColumns.map(column => {
        if (column.id === fromStage && column.limit !== undefined) {
          return { ...column, limit: Math.max(0, column.limit - 1) };
        } else if (column.id === toStage && column.limit !== undefined) {
          return { ...column, limit: column.limit + 1 };
        }
        return column;
      })
    );

    // Handle restricted moves from Won/Lost
    if (fromStage === 'Won' || fromStage === 'Lost') {
      toastError(`Leads cannot be moved from the ${fromStage} stage.`);
      // Revert the optimistic updates
      setLeads(prevLeads =>
        prevLeads.map(lead =>
          lead.id === leadId ? { ...lead, stage: fromStage } : lead
        )
      );
      // Revert column limits
      setColumnsLocal(prevColumns =>
        prevColumns.map(column => {
          if (column.id === fromStage && column.limit !== undefined) {
            return { ...column, limit: column.limit + 1 };
          } else if (column.id === toStage && column.limit !== undefined) {
            return { ...column, limit: Math.max(0, column.limit - 1) };
          }
          return column;
        })
      );
      return;
    }

    // Handle restricted move to New
    if (toStage === 'New') {
      toastError(t('pipeline.restrictedMoveToNew'));
      // Revert the optimistic updates
      setLeads(prevLeads =>
        prevLeads.map(lead =>
          lead.id === leadId ? { ...lead, stage: fromStage } : lead
        )
      );
      // Revert column limits
      setColumnsLocal(prevColumns =>
        prevColumns.map(column => {
          if (column.id === fromStage && column.limit !== undefined) {
            return { ...column, limit: column.limit + 1 };
          } else if (column.id === toStage && column.limit !== undefined) {
            return { ...column, limit: Math.max(0, column.limit - 1) };
          }
          return column;
        })
      );
      return;
    }

    // Check for moves that require confirmation
    const isBackwardMove =
      (fromStage === 'Contacted' && toStage === 'Follow-up Assigned') ||
      (fromStage === 'On Hold' && toStage === 'Follow-up Assigned') ||
      (fromStage === 'On Hold' && toStage === 'Contacted');

    if (isBackwardMove) {
      setMoveToConfirm({ leadId, fromStage, toStage });
      setIsConfirmModalOpen(true);
      return;
    }

    // If no special conditions, proceed with the move directly
    executeMove(leadId, fromStage, toStage);
  };

  // Handle filters change
  const handleFiltersChange = useCallback((newFilters: {
    search?: string;
    assignedTo?: string;
    sort?: string;
    order?: string;
  }) => {
    setFilters(newFilters);
    setCurrentPage(0);
    setHasMore(true);
    loadPipelineLeads(true, 0, newFilters);
  }, []);

  // Initial load
  useEffect(() => {
    loadPipelineLeads(true, 0);
  }, []);

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore && !isLoading) {
          loadMoreLeads();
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
  }, [hasMore, isLoadingMore, isLoading, loadMoreLeads]);

  // Render loading state
  if (isLoading && isInitialLoad) {
    return <MenuContentSkeletonLoader />;
  }

  // Render error state
  if (error) {
    return (
      <ErrorCard
        title={t('pipeline.errorLoadingPipeline')}
        message={error}
        buttonText={t('common.tryAgain')}
        onAction={() => loadPipelineLeads(true, 0)}
        Icon={Users}
      />
    );
  }

  // Render empty state
  if (stats?.totalLeads === 0 && !isLoading) {
    return (
      <NoDataComponent
        icon={<Users size={52} />}
        title={t('pipeline.noLeadsInPipeline')}
        description={t('pipeline.noLeadsInPipelineDescription')}
        buttonText={t('pipeline.createLead')}
        onAction={() => onAddLead?.('new')}
      />
    );
  }

  // Render Kanban board
  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 min-h-0 overflow-scroll">
        {isMobile ? (
          <MobileKanbanBoard
            leads={leads}
            columns={columnsLocal}
            onLeadMove={handleLeadMove}
            onLeadClick={onLeadClick || (() => { })}
            onAddLead={onAddLead || (() => { })}
            className={className}
          />
        ) : (
          <LeadKanbanBoard
            leads={leads}
            columns={columnsLocal}
            onLeadMove={handleLeadMove}
            onLeadClick={onLeadClick}
            onAddLead={onAddLead}
            totalLeadsCount={stats?.totalLeads}
            onFiltersChange={handleFiltersChange}
            isLoading={isLoading}
            className={className}
            onView={onView}
            onHistory={onHistory}
            onDelete={onDelete}
          />
        )}
      </div>

      {/* Infinite scroll trigger */}
      {!isLoading && !error && leads.length > 0 && (
        <div ref={observerTarget} className="h-20 flex items-center justify-center">
          {isLoadingMore && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-sm">{t('pipeline.loadingMoreLeads')}</span>
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        isOpen={isConfirmModalOpen}
        onClose={handleCancelMove}
        onConfirm={handleConfirmMove}
        title={t('pipeline.areYouSure')}
        message={t('pipeline.previousStageMoveConfirm')}
        confirmText={t('common.confirm')}
        cancelText={t('common.cancel')}
        variant="warning"
      />

      <button
        onClick={scrollToTop}
        className="fixed bottom-10 right-10 z-50 bg-transparent border border-border rounded-full p-3 shadow-lg hover:bg-accent transition-all animate-fade-in group"
      >
        <ArrowUp className="w-6 h-6" />
        <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gradient-card text-sm text-foreground px-3 py-2  rounded-md shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap mb-3">
          {t('pipeline.scrolltoTop')}
        </span>
      </button>
    </div>
  );
};

export default PipelineKanbanWrapper;