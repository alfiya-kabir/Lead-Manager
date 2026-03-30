import React, { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Settings, Download, Users } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  type KanbanColumn,
  type KanbanLead,
} from '@/components/kanban/LeadKanbanBoard';
import { PipelineKanbanWrapper } from './PipelineKanbanWrapper';
import { useToast } from '@/contexts/ToastContext';
import { LeadFormContainer } from '@/pages/LeadsManagement/leadCreation/LeadFormContainer';
import { type PipelineStats, type StatusMetadata } from '@/types/lead-types';
import { LeadHistoryDrawer } from '@/pages/LeadsManagement/leadsListing/components/LeadHistoryDrawer';
import LeadsService from '@/services/leads-service';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import type { LeadHistoryEntry } from '@/types/lead-types';

import { PageHeader } from '@/components/common/PageHeader';
import GradientArrowLeft from '@/components/ui/GradientArrowLeft';

export const LeadsKanban: React.FC = () => {
  const { t } = useTranslation('modules');
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { success, error: toastError } = useToast();
  const [selectedLead, setSelectedLead] = useState<KanbanLead | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreatingLead, setIsCreatingLead] = useState(false);
  const [isViewMode, setIsViewMode] = useState(false);
  const [stats, setStats] = useState<PipelineStats | null>(null);
  const [stageDistribution, setStageDistribution] = useState<StatusMetadata[]>(
    []
  );

  // Define the pipeline stages
  const PIPELINE_STAGES: KanbanColumn[] = [
    {
      id: 'New',
      title: t('pipeline.newLead'),
      color: 'bg-blue-500',
      description: t('pipeline.newLeadDescription'),
    },
    {
      id: 'Follow-up Assigned',
      title: t('pipeline.follow-upassigned'),
      color: 'bg-yellow-500',
      description: t('pipeline.followUpDescription'),
    },
    {
      id: 'Contacted',
      title: t('pipeline.contacted'),
      color: 'bg-purple-500',
      description: t('pipeline.contactedDescription'),
    },
    {
      id: 'On Hold',
      title: t('pipeline.onHold'),
      color: 'bg-orange-500',
      description: t('pipeline.onHoldDescription'),
    },
    {
      id: 'Won',
      title: t('pipeline.won'),
      color: 'bg-green-500',
      description: t('pipeline.wonDescription'),
    },
    {
      id: 'Lost',
      title: t('pipeline.lost'),
      color: 'bg-gray-500',
      description: t('pipeline.lostDescription'),
    },
  ];

  const columnsWithLimits = useMemo(() => {
    return PIPELINE_STAGES.map((stageColumn) => {
      const stageMeta = stageDistribution.find(
        (stage) =>
          stage.status.toLowerCase().replace(/_/g, ' ') ===
          stageColumn.id.toLowerCase() ||
          stage.status.toLowerCase() ===
          stageColumn.id.toLowerCase().replace(/ /g, '_') ||
          stage.status.toLowerCase() ===
          stageColumn.title.toLowerCase().replace(/ /g, '_') ||
          (stage.status === 'WON' && stageColumn.id === 'Won') ||
          (stage.status === 'LOST' && stageColumn.id === 'Lost') ||
          (stage.status === 'NEW' && stageColumn.id === 'New') ||
          (stage.status === 'ON_HOLD' && stageColumn.id === 'On Hold') ||
          (stage.status === 'CONTACTED' && stageColumn.id === 'Contacted') ||
          (stage.status === 'FOLLOW_UP_ASSIGNED' &&
            stageColumn.id === 'Follow-up Assigned')
      );
      return {
        ...stageColumn,
        limit: stageMeta?.count,
      };
    });
  }, [stageDistribution]);

  // History drawer state
  const [isHistoryDrawerOpen, setIsHistoryDrawerOpen] = useState(false);
  const [historyData, setHistoryData] = useState<LeadHistoryEntry[]>([]);

  // Delete modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [leadToDelete, setLeadToDelete] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const removeLeadCreationFormParam = () => {
    // Remove the createLead parameter from the URL
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.delete('createLead');
    setSearchParams(newSearchParams, { replace: true });
  };

  const handleLeadClick = (lead: KanbanLead) => {
    setSelectedLead(lead);
    setIsModalOpen(true);
  };

  const handleStatsUpdate = (newStats: PipelineStats | null) => {
    if (newStats && !Array.isArray(newStats)) {
      setStats(newStats);
    } else {
      setStats(null);
    }
  };

  const handleMetadataUpdate = (metadata: StatusMetadata[]) => {
    setStageDistribution(metadata);
  };

  // Initialize state from URL parameters
  useEffect(() => {
    if (searchParams.get('createLead') === 'true') {
      setIsCreatingLead(true);
      setIsViewMode(false);
    }
  }, [location, searchParams]);

  // Handle add lead from kanban
  const handleAddLead = (stageId: string) => {
    setIsCreatingLead(true);
    setIsViewMode(false);
    navigate('?createLead=true', { replace: true });
  };

  // Handle lead created
  const handleLeadCreated = () => {
    setIsCreatingLead(false);
    setIsViewMode(false);
    setSelectedLead(null);
    removeLeadCreationFormParam();
    success(t('pipeline.leadCreateSuccess'));
  };

  // Handle cancel create
  const handleCancelCreate = () => {
    setIsCreatingLead(false);
    setIsViewMode(false);
    setSelectedLead(null);
    removeLeadCreationFormParam();
  };

  // Handle view lead
  const handleViewLead = (lead: KanbanLead) => {
    setSelectedLead(lead);
    setIsViewMode(true);
    setIsCreatingLead(true);
  };

  // Handle history
  const handleHistory = async (lead: KanbanLead) => {
    setSelectedLead(lead);
    setIsHistoryDrawerOpen(true);
    try {
      const response = await LeadsService.getLeadHistory(Number(lead.id));
      setHistoryData(response.data);
    } catch (error) {
      toastError(t('pipeline.failedtoFetchLeadHistory'));
      setHistoryData([]);
    }
  };

  // Handle delete
  const handleDelete = (leadId: number) => {
    setLeadToDelete(leadId);
    setIsDeleteModalOpen(true);
  };

  const handleCancelDelete = () => {
    setIsDeleteModalOpen(false);
    setLeadToDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!leadToDelete || isDeleting) return;

    setIsDeleting(true);
    try {
      await LeadsService.deleteLead(leadToDelete);
      setIsDeleteModalOpen(false);
      setLeadToDelete(null);
      success('Lead deleted successfully');
      // The PipelineKanbanWrapper will automatically refetch
    } catch (error) {
      toastError(
        error instanceof Error ? error.message : 'Failed to delete lead'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const statsData = [
    {
      title: t('leads.totalLeads'),
      value: stats?.totalLeads ?? 0,
      icon: Users,
      iconBg: 'bg-violet-50 dark:bg-violet-900/20',
      iconColor: 'text-violet-600',
    },
    {
      title: t('leads.activeLeads'),
      value: stats?.totalActiveLeads ?? 0,
      icon: Users,
      iconBg: 'bg-green-50 dark:bg-green-900/20',
      iconColor: 'text-green-600',
    },
    {
      title: t('leads.closedLeads'),
      value: stats?.totalClosedLeads ?? 0,
      icon: Users,
      iconBg: 'bg-indigo-50 dark:bg-indigo-900/20',
      iconColor: 'text-indigo-600',
    },
    {
      title: t('leads.newThisMonth'),
      value: stats?.totalThisMonthLeads ?? 0,
      icon: Users,
      iconBg: 'bg-blue-50 dark:bg-blue-900/20',
      iconColor: 'text-blue-600',
    },
  ];

  return (
    <div className="flex h-full animate-fade-in flex-col">
      <PageHeader
        title={t('pipeline.salesPipeline')}
        subtitle={t('pipeline.manageLeadsDescription')}
      >
        {isCreatingLead ? (
          <Button
            variant="ghost"
            onClick={() => {
              removeLeadCreationFormParam();
              handleCancelCreate();
            }}
            className="group p-0 h-auto hover:bg-transparent"
          >
            <div className="flex items-center gap-1">
              <GradientArrowLeft className="h-6 w-6" />
              <span className="text-sm font-medium bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent group-hover:from-blue-600 group-hover:to-purple-700 transition-colors">
                {t('label.back', 'Back')}
              </span>
            </div>
          </Button>
        ) : (
          <Button
            variant="default"
            onClick={() => handleAddLead('new')}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-md hover:shadow-lg transition-all duration-200"
          >
            <Plus className="mr-2 h-4 w-4" />
            {t('pipeline.createLead')}
          </Button>
        )}
      </PageHeader>

      {/* Show Lead Creation/View Form if creating or viewing */}
      {isCreatingLead ? (
        <div className="p-6">
          <LeadFormContainer
            onLeadCreated={handleLeadCreated}
            onCancel={handleCancelCreate}
            leadId={
              isViewMode && selectedLead ? Number(selectedLead.id) : undefined
            }
            mode={isViewMode ? 'view' : 'create'}
          />
        </div>
      ) : (
        <>
          {/* Stats Cards */}
          {stats && (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4">
              {statsData?.map((stat, idx) => (
                <Card key={idx} className="p-4">
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl ${stat.iconBg}`}
                    >
                      <stat.icon className={`h-6 w-6 ${stat.iconColor}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm text-muted-foreground">
                        {stat.title}
                      </div>
                      <div className="text-2xl font-bold text-foreground">
                        {stat.value}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* Stage Distribution */}
          {stageDistribution.length > 0 && (
            <div className="mt-4">
              <div className="flex items-center space-x-4 text-sm">
                {stageDistribution.map((stage) => {
                  const stageConfig = PIPELINE_STAGES.find(
                    (s) =>
                      s.id.toLowerCase().replace(/ /g, '_') ===
                      stage.status.toLowerCase() ||
                      s.title.toLowerCase().replace(/ /g, '_') ===
                      stage.status.toLowerCase() ||
                      (stage.status === 'WON' && s.id === 'Closed Won') ||
                      (stage.status === 'LOST' && s.id === 'Closed Lost') ||
                      (stage.status === 'NEW' && s.id === 'New') ||
                      (stage.status === 'ON_HOLD' && s.id === 'On Hold') ||
                      (stage.status === 'CONTACTED' &&
                        s.id === 'Contacted') ||
                      (stage.status === 'FOLLOW_UP_ASSIGNED' &&
                        s.id === 'Follow-up Assigned')
                  );
                  return (
                    <div
                      key={stage.status}
                      className="flex items-center space-x-2"
                    >
                      <div
                        className={`h-3 w-3 rounded-full ${stageConfig?.color || 'bg-gray-500'}`}
                      />
                      <span className="text-muted-foreground">
                        {stageConfig
                          ? t(
                            `pipeline.${stageConfig.id.toLowerCase().replace(' ', '')}`
                          )
                          : stage.status}
                        :
                      </span>
                      <span className="font-medium">{stage.count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Kanban Board Wrapper */}
          <div className="flex-1 overflow-hidden pt-4">
            <PipelineKanbanWrapper
              columns={columnsWithLimits}
              onLeadClick={handleLeadClick}
              onAddLead={handleAddLead}
              onStatsUpdate={handleStatsUpdate}
              onMetadataUpdate={handleMetadataUpdate}
              className="h-full"
              onView={handleViewLead}
              onHistory={handleHistory}
              onDelete={handleDelete}
            />
          </div>

          {/* Lead History Drawer */}
          <LeadHistoryDrawer
            isOpen={isHistoryDrawerOpen}
            onClose={() => setIsHistoryDrawerOpen(false)}
            lead={
              selectedLead
                ? {
                  id: Number(selectedLead.id),
                  name: `${selectedLead.firstName} ${selectedLead.lastName}`,
                  status: selectedLead.status,
                  email: selectedLead.email,
                  createdAt: selectedLead.createdAt,
                }
                : undefined
            }
            historyData={historyData}
          />

          {/* Delete Confirmation Modal */}
          <ConfirmModal
            isOpen={isDeleteModalOpen}
            onClose={handleCancelDelete}
            onConfirm={handleConfirmDelete}
            title={t('pipeline.areYouSure')}
            message={t('pipeline.leadDeleteConfirmation')}
            confirmText={t('pipeline.delete')}
            cancelText={t('pipeline.cancel')}
            variant="danger"
            isLoading={isDeleting}
          />
        </>
      )}
    </div>
  );
};
