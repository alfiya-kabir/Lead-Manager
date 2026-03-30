import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  DndContext,
  type DragEndEvent,
  type DragOverEvent,
  DragOverlay,
  type DragStartEvent,
  MouseSensor,
  TouchSensor,
  type UniqueIdentifier,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { 
  Plus, 
  Filter, 
  Search, 
  MoreHorizontal, 
  Users,
  DollarSign,
  Calendar,
  Phone,
  Mail,
  MessageSquare,
  Eye,
  History
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils';
import type { Lead } from '@/types';
import { useLeadStore } from '@/store/lead-store';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import { UserSearchableSelect } from '@/components/common/UserSearchableSelect';
import { NoDataAvailable } from '@/components/common/NoDataAvailable';
import { ActionButtons } from '@/pages/LeadsManagement/leadsListing/components/Actions/ActionsButtons';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/portalled-dropdown-menu';

// Kanban Column Configuration
export interface KanbanColumn {
  id: string;
  title: string;
  color: string;
  description: string;
  limit?: number;
}

// Enhanced Lead interface for Kanban
export interface KanbanLead extends Omit<Lead, 'assignedTo'> {
  priority: 'high' | 'medium' | 'low';
  dealValue: number;
  lastActivity: string;
  nextFollowUp?: string;
  assignedTo: string;
  tags: string[];
  stage: string;
}

interface LeadKanbanBoardProps {
  leads: KanbanLead[];
  columns: KanbanColumn[];
  onLeadMove: (leadId: string, fromStage: string, toStage: string) => void;
  onLeadClick?: (lead: KanbanLead) => void;
  onAddLead?: (stage: string) => void;
  onFiltersChange?: (filters: { search?: string; assignedTo?: string; sort?: string; order?: string }) => void;
  isLoading?: boolean;
  className?: string;
  onView: (lead: KanbanLead) => void;
  onHistory: (lead: KanbanLead) => void;
  onDelete: (leadId: number) => void;
  totalLeadsCount?: number;
}

interface KanbanColumnProps {
  column: KanbanColumn;
  leads: KanbanLead[];
  onAddLead?: (stage: string) => void;
  onView: (lead: KanbanLead) => void;
  onHistory: (lead: KanbanLead) => void;
  onDelete: (leadId: number) => void;
}

interface LeadCardProps {
  lead: KanbanLead;
  onClick?: (lead: KanbanLead) => void;
  isDragging?: boolean;
  onView: (lead: KanbanLead) => void;
  onHistory: (lead: KanbanLead) => void;
  onDelete: (leadId: number) => void;
}

// Kanban Action Menu Component (View and History only)
const KanbanActionMenu: React.FC<{
  lead: KanbanLead;
  onView: (lead: KanbanLead) => void;
  onHistory: (lead: KanbanLead) => void;
}> = ({ lead, onView, onHistory }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleView = () => {
    setIsOpen(false);
    onView(lead);
  };

  const handleHistory = () => {
    setIsOpen(false);
    onHistory(lead);
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuItem onClick={handleView} className="cursor-pointer">
          <Eye className="mr-2 h-4 w-4" />
          <span>View</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleHistory} className="cursor-pointer">
          <History className="mr-2 h-4 w-4" />
          <span>History</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

// Lead Card Component
const LeadCard: React.FC<LeadCardProps> = ({ lead, onClick, isDragging = false, onView, onHistory, onDelete }) => {

  return (
    <Card
      className={cn(
        "p-4 mb-3 cursor-pointer transition-all duration-200 hover:shadow-md border border-border/50",
        isDragging && "opacity-50 rotate-2 scale-105 shadow-lg",
        "group hover:border-primary/20"
      )}
      onClick={() => onClick?.(lead)}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-foreground text-sm truncate group-hover:text-primary transition-colors">
            {lead.firstName || ''} {lead.lastName || ''}
          </h4>
          {/* <p className="text-xs text-muted-foreground truncate">{lead.company || 'No Company'}</p> */}
        </div>
        <div className="flex items-center space-x-1 ml-2">
          {/* <div className={cn("w-2 h-2 rounded-full", getPriorityColor(lead.priority))} /> */}
          <div onClick={(e) => e.stopPropagation()}>
            <KanbanActionMenu 
              lead={lead}
              onView={onView}
              onHistory={onHistory}
            />
          </div>
        </div>
      </div>

      {/* Contact Info */}
      <div className="space-y-1 mb-3">
        <div className="flex items-center text-xs text-muted-foreground">
          <Mail className="w-3 h-3 mr-1" />
          <span className="truncate">{lead.email}</span>
        </div>
        {lead.phone && (
          <div className="flex items-center text-xs text-muted-foreground">
            <Phone className="w-3 h-3 mr-1" />
            <span>{lead.phone}</span>
          </div>
        )}
      </div>
      {lead.source &&
     <StatusBadge status={lead.source} type="industry" />
      }

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border/30">
        <div className="flex items-center space-x-1">
          <Calendar className="w-3 h-3" />
          <span>{formatDate(lead?.createdAt)}</span>
        </div>
        <div className="flex items-center space-x-1">
          <Users className="w-3 h-3" />
          <span className="truncate max-w-[60px]">{lead?.assignedTo}</span>
        </div>
      </div>

      {/* Next Follow-up */}
      {lead.nextFollowUp && (
        <div className="mt-2 p-2 bg-primary/5 rounded text-xs text-primary flex items-center">
          <Calendar className="w-3 h-3 mr-1" />
          <span>Next: {lead.nextFollowUp}</span>
        </div>
      )}
    </Card>
  );
};

// Draggable Lead Card Wrapper
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { StatusBadge } from '../ui/StatusBadge';
import { useTranslation } from 'react-i18next';
import { formatDate } from '@/utils/timeZoneUtils';

const DraggableLeadCard: React.FC<LeadCardProps> = ({ lead, onClick, onView, onHistory, onDelete }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: lead.id,
    data: {
      type: 'lead',
      lead,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
    >
      <LeadCard 
        lead={lead} 
        onClick={onClick} 
        isDragging={isDragging}
        onView={onView}
        onHistory={onHistory}
        onDelete={onDelete}
      />
    </div>
  );
};

// Kanban Column Component
const KanbanColumn: React.FC<KanbanColumnProps> = ({ column, leads, onAddLead, onView, onHistory, onDelete }) => {
  const leadIds = useMemo(() => leads.map(lead => lead.id), [leads]);
  
  const totalValue = leads.reduce((sum, lead) => sum + lead.dealValue, 0);
  const formatCurrency = (value: number) => {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
    return `$${value.toLocaleString()}`;
  };

  return (
    <div className="flex flex-col h-full min-w-[320px] max-w-[320px]">
      {/* Column Header */}
      <div className="p-4 border-b border-border/50">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <div className={cn("w-3 h-3 rounded-full", column.color)} />
            <h3 className="font-semibold text-foreground">{column.title}</h3>
            <Badge variant="secondary" className="text-xs">
              {leads.length}
              {column.limit && `/${column.limit}`}
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={() => onAddLead?.(column.id)}
          >
            <Plus className="w-3 h-3" />
          </Button>
        </div>
        
        <p className="text-xs text-muted-foreground mb-2">{column.description}</p>
        
      </div>

      {/* Column Content */}
      <div className="flex-1 overflow-y-auto p-4 min-h-[200px]">
        <SortableContext items={leadIds} strategy={verticalListSortingStrategy}>
          {leads.map((lead) => (
            <DraggableLeadCard 
              key={lead.id} 
              lead={lead} 
              onView={onView}
              onHistory={onHistory}
              onDelete={onDelete}
            />
          ))}
        </SortableContext>
        
        {/* Empty State */}
        {leads.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Users className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No leads in this stage</p>
            <Button
              variant="ghost"
              size="sm"
              className="mt-2"
              onClick={() => onAddLead?.(column.id)}
            >
              <Plus className="w-3 h-3 mr-1" />
              Add Lead
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

// Main Kanban Board Component
export const LeadKanbanBoard: React.FC<LeadKanbanBoardProps> = ({
  leads,
  columns,
  onLeadMove,
  onLeadClick,
  onAddLead,
  onFiltersChange,
  isLoading = false,
  className,
  onView,
  onHistory,
  onDelete,
  totalLeadsCount,
}) => {
  const { leadUsers, fetchLeadUsers } = useLeadStore();

  const {t} = useTranslation('modules');
  
  // UI state
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null);
  const [search, setSearch] = useState('');
  const [selectedAssignee, setSelectedAssignee] = useState('all');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const topScrollRef = useRef<HTMLDivElement>(null);
  const bottomScrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [contentWidth, setContentWidth] = useState(0);
  const isTopScrolling = useRef(false);
  const isBottomScrolling = useRef(false);

  // Configure sensors for both mouse and touch
  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 200,
        tolerance: 5,
      },
    })
  );

  // Fetch lead users on mount
  useEffect(() => {
    const loadLeadUsers = async () => {
      try {
        await fetchLeadUsers(true);
      } catch (err) {
      }
    };

    loadLeadUsers();
  }, [fetchLeadUsers]);

  // Synchronize scrollbars
  useEffect(() => {
    const topDiv = topScrollRef.current;
    const bottomDiv = bottomScrollRef.current;
    let scrollTimeout: number;

    if (!topDiv || !bottomDiv) return;

    const handleTopScroll = () => {
      if (isBottomScrolling.current) return;
      isTopScrolling.current = true;
      bottomDiv.scrollLeft = topDiv.scrollLeft;
      clearTimeout(scrollTimeout);
      scrollTimeout = window.setTimeout(() => {
        isTopScrolling.current = false;
      }, 100);
    };

    const handleBottomScroll = () => {
      if (isTopScrolling.current) return;
      isBottomScrolling.current = true;
      topDiv.scrollLeft = bottomDiv.scrollLeft;
      clearTimeout(scrollTimeout);
      scrollTimeout = window.setTimeout(() => {
        isBottomScrolling.current = false;
      }, 100);
    };

    topDiv.addEventListener('scroll', handleTopScroll);
    bottomDiv.addEventListener('scroll', handleBottomScroll);

    return () => {
      topDiv.removeEventListener('scroll', handleTopScroll);
      bottomDiv.removeEventListener('scroll', handleBottomScroll);
      clearTimeout(scrollTimeout);
    };
  }, []);

  // Measure content width for the fake scrollbar
  useEffect(() => {
    if (contentRef.current) {
      setContentWidth(contentRef.current.scrollWidth);
    }
  }, [leads, columns]); // Recalculate when content changes

  // Notify parent component when filters change
  useEffect(() => {
    const timer = setTimeout(() => {
      onFiltersChange?.({
        search: search || undefined,
        assignedTo: selectedAssignee !== 'all' ? selectedAssignee : undefined,
        sort: 'createdAt',
        order: sortOrder,
      });
    }, 300); // Debounce search

    return () => clearTimeout(timer);
  }, [search, selectedAssignee, sortOrder, onFiltersChange]);

  // Group leads by stage
  const leadsByStage = useMemo(() => {
    const grouped: Record<string, KanbanLead[]> = {};
    columns.forEach(column => {
      grouped[column.id] = leads.filter(lead => lead.stage === column.id);
    });
    return grouped;
  }, [leads, columns]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over) {
      setActiveId(null);
      return;
    }

    const activeId = active.id;
    const overId = over.id;
    
    // Find the lead being dragged
    const activeLead = leads.find(lead => lead.id === activeId);
    if (!activeLead) {
      setActiveId(null);
      return;
    }

    // Determine the target stage
    let targetStage = overId as string;
    
    // If dropped on another lead, get that lead's stage
    const overLead = leads.find(lead => lead.id === overId);
    if (overLead) {
      targetStage = overLead.stage;
    }

    // If the stage changed, notify parent component
    if (activeLead.stage !== targetStage) {
      onLeadMove(String(activeLead.id), activeLead.stage || '', targetStage);
    }

    setActiveId(null);
  };

  const activeLead = activeId ? leads.find(lead => lead.id === activeId) : null;

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Filters and Search */}
      <div className="p-4 border-b border-border/50 bg-background/50 backdrop-blur-sm">
        <div className="flex items-center space-x-4 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder={t('pipeline.searchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <UserSearchableSelect
            value={selectedAssignee}
            onChange={setSelectedAssignee}
            placeholder={t('pipeline.allAssignees')}
            className="w-[180px]"
            userOptions={leadUsers}
          />
          
          <Select value={sortOrder} onValueChange={(value: 'asc' | 'desc') => setSortOrder(value)}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="desc">{t('pipeline.newestFirst')}</SelectItem>
              <SelectItem value="asc">{t('pipeline.oldestFirst')}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Summary Stats */}
        <div className="flex items-center space-x-6 text-sm text-muted-foreground">
          <span>{t('pipeline.totalLeads')}: <strong className="text-foreground">{leads.length}{totalLeadsCount ? ` / ${totalLeadsCount}` : ''}</strong></span>
          {/* <span>Total Value: <strong className="text-foreground">
            ${leads.reduce((sum, lead) => sum + lead.dealValue, 0).toLocaleString()}
          </strong></span> */}
        </div>
      </div>

      {/* Fake Top Scrollbar */}
      <div ref={topScrollRef} className="overflow-x-auto h-4 bg-gray-100 dark:bg-gray-800">
        <div style={{ width: contentWidth, height: '1px' }} />
      </div>

      {/* Kanban Board or No Data */}
      {leads.length === 0 ? (
        <div className="flex-1 flex items-center justify-center p-8 w-full">
          <div className="w-full max-w-2xl">
            <NoDataAvailable
              title="No Leads Found"
              message="No leads found matching your search or filter criteria."
            />
          </div>
        </div>
      ) : (
        <div ref={bottomScrollRef} className="flex-1 overflow-x-auto">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <div ref={contentRef} className="flex space-x-4 p-4" style={{ width: 'max-content' }}>
              {columns.map((column) => (
                <div key={column.id} className="bg-background/50 rounded-lg border border-border/50">
                  <KanbanColumn
                    column={column}
                    leads={leadsByStage[column.id] || []}
                    onAddLead={onAddLead}
                    onView={onView}
                    onHistory={onHistory}
                    onDelete={onDelete}
                  />
                </div>
              ))}
            </div>

            <DragOverlay>
              {activeLead ? (
                <LeadCard 
                  lead={activeLead} 
                  isDragging={true}
                  onView={onView}
                  onHistory={onHistory}
                  onDelete={onDelete}
                />
              ) : null}
            </DragOverlay>
          </DndContext>
        </div>
      )}
    </div>
  );
};