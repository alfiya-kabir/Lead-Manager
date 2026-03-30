import React, { useState } from 'react';
import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  closestCenter,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  Plus,
  MoreHorizontal,
  Calendar,
  DollarSign,
  User,
  Phone,
  Mail,
  Building,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { useMobile, useSwipeGesture } from '@/hooks/useMobile';
import type { KanbanColumn, KanbanLead } from './LeadKanbanBoard';
import { Card } from '../ui';

interface MobileKanbanBoardProps {
  leads: KanbanLead[];
  columns: KanbanColumn[];
  onLeadMove: (leadId: string, fromStage: string, toStage: string) => void;
  onLeadClick: (lead: KanbanLead) => void;
  onAddLead: (stage: string) => void;
  className?: string;
}

const MobileLeadCard: React.FC<{
  lead: KanbanLead;
  onClick: (lead: KanbanLead) => void;
}> = ({ lead, onClick }) => {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-red-500 bg-red-50/50';
      case 'medium': return 'border-l-yellow-500 bg-yellow-50/50';
      case 'low': return 'border-l-green-500 bg-green-50/50';
      default: return 'border-l-gray-300';
    }
  };

  const formatCurrency = (value: number) => {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
    return `$${value.toLocaleString()}`;
  };

  return (
    <Card
      className={`p-3 cursor-pointer transition-all hover:shadow-md border-l-4 ${getPriorityColor(lead.priority)} active:scale-95`}
      onClick={() => onClick(lead)}
    >
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-sm text-foreground truncate">
              {lead.firstName || ''} {lead.lastName || ''}
            </h3>
            <p className="text-xs text-muted-foreground truncate">
              {lead.company || 'No Company'}
            </p>
          </div>
          <Badge variant="outline" className={`text-xs ${getPriorityColor(lead.priority)}`}>
            {lead.priority}
          </Badge>
        </div>

        {/* Value and Score */}
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center space-x-1 text-green-600">
            <DollarSign className="w-3 h-3" />
            <span className="font-medium">{formatCurrency(lead.dealValue)}</span>
          </div>
          <div className="text-muted-foreground">
            Score: {lead.leadScore || lead.score || 0}
          </div>
        </div>

        {/* Contact Info */}
        <div className="flex items-center space-x-3 text-xs text-muted-foreground">
          {lead.email && (
            <div className="flex items-center space-x-1">
              <Mail className="w-3 h-3" />
              <span className="truncate max-w-20">{lead.email}</span>
            </div>
          )}
          {lead.phone && (
            <div className="flex items-center space-x-1">
              <Phone className="w-3 h-3" />
              <span>{lead.phone}</span>
            </div>
          )}
        </div>

        {/* Tags and Assigned */}
        <div className="flex items-center justify-between">
          <div className="flex flex-wrap gap-1">
            {lead.tags?.slice(0, 2).map((tag, index) => (
              <Badge key={index} variant="secondary" className="text-xs px-1 py-0">
                {tag}
              </Badge>
            ))}
            {lead.tags && lead.tags.length > 2 && (
              <Badge variant="secondary" className="text-xs px-1 py-0">
                +{lead.tags.length - 2}
              </Badge>
            )}
          </div>
          {lead.assignedTo && (
            <div className="flex items-center space-x-1">
              <Avatar className="w-4 h-4">
                <AvatarFallback className="text-xs">
                  {lead.assignedTo.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
            </div>
          )}
        </div>

        {/* Activity */}
        {lead.lastActivity && (
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center space-x-1">
              <Calendar className="w-3 h-3" />
              <span>Last: {lead.lastActivity}</span>
            </div>
            {lead.nextFollowUp && (
              <span className="text-orange-600">
                Next: {lead.nextFollowUp}
              </span>
            )}
          </div>
        )}
      </div>
    </Card>
  );
};

const MobileKanbanColumn: React.FC<{
  column: KanbanColumn;
  leads: KanbanLead[];
  onLeadClick: (lead: KanbanLead) => void;
  onAddLead: (stage: string) => void;
}> = ({ column, leads, onLeadClick, onAddLead }) => {
  const columnLeads = leads.filter(lead => lead.stage === column.id);
  const totalValue = columnLeads.reduce((sum, lead) => sum + lead.dealValue, 0);

  const formatCurrency = (value: number) => {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
    return `$${value.toLocaleString()}`;
  };

  return (
    <div className="flex-shrink-0 w-80 bg-muted/30 rounded-lg p-3">
      {/* Column Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${column.color}`} />
          <h3 className="font-medium text-sm">{column.title}</h3>
          <Badge variant="secondary" className="text-xs">
            {columnLeads.length}
          </Badge>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onAddLead(column.id)}
          className="h-6 w-6"
        >
          <Plus className="w-3 h-3" />
        </Button>
      </div>

      {/* Column Stats */}
      <div className="text-xs text-muted-foreground mb-3">
        <div>{column.description}</div>
        {totalValue > 0 && (
          <div className="mt-1 font-medium text-green-600">
            Total: {formatCurrency(totalValue)}
          </div>
        )}
        {column.limit && columnLeads.length >= column.limit && (
          <div className="mt-1 text-orange-600">
            Limit reached ({column.limit})
          </div>
        )}
      </div>

      {/* Leads List */}
      <ScrollArea className="h-96">
        <div className="space-y-2">
          {columnLeads.map((lead) => (
            <MobileLeadCard
              key={lead.id}
              lead={lead}
              onClick={onLeadClick}
            />
          ))}
          {columnLeads.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <User className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-xs">No leads</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};

export const MobileKanbanBoard: React.FC<MobileKanbanBoardProps> = ({
  leads,
  columns,
  onLeadMove,
  onLeadClick,
  onAddLead,
  className = ''
}) => {
  const { isMobile } = useMobile();
  const [activeColumn, setActiveColumn] = useState(0);
  const [draggedLead, setDraggedLead] = useState<KanbanLead | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 100,
        tolerance: 8,
      },
    })
  );

  const swipeGesture = useSwipeGesture((gesture) => {
    if (gesture.direction === 'left' && activeColumn < columns.length - 1) {
      setActiveColumn(prev => prev + 1);
    } else if (gesture.direction === 'right' && activeColumn > 0) {
      setActiveColumn(prev => prev - 1);
    }
  });

  const handleDragStart = (event: DragStartEvent) => {
    const leadId = event.active.id as string;
    const lead = leads.find(l => String(l.id) === leadId);
    setDraggedLead(lead || null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over || !draggedLead) {
      setDraggedLead(null);
      return;
    }

    const fromStage = draggedLead.stage;
    const toStage = over.id as string;

    if (fromStage !== toStage) {
      onLeadMove(String(active.id), fromStage, toStage);
    }

    setDraggedLead(null);
  };

  if (!isMobile) {
    return null; // Only show on mobile
  }

  return (
    <div className={`h-full flex flex-col ${className}`}>
      {/* Tab Navigation */}
      <div className="border-b border-border">
        <Tabs value={columns[activeColumn]?.id} onValueChange={(value) => {
          const index = columns.findIndex(col => col.id === value);
          if (index !== -1) setActiveColumn(index);
        }}>
          <div className="flex items-center px-4 py-2">
            <Button
              variant="ghost"
              size="icon"
              disabled={activeColumn === 0}
              onClick={() => setActiveColumn(prev => Math.max(0, prev - 1))}
              className="h-8 w-8 mr-2"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            
            <ScrollArea className="flex-1">
              <TabsList className="inline-flex h-9 items-center justify-start rounded-md bg-muted p-1 text-muted-foreground">
                {columns.map((column) => (
                  <TabsTrigger
                    key={column.id}
                    value={column.id}
                    className="inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                  >
                    <div className={`w-2 h-2 rounded-full ${column.color} mr-2`} />
                    {column.title}
                    <Badge variant="secondary" className="ml-2 text-xs">
                      {leads.filter(lead => lead.stage === column.id).length}
                    </Badge>
                  </TabsTrigger>
                ))}
              </TabsList>
            </ScrollArea>

            <Button
              variant="ghost"
              size="icon"
              disabled={activeColumn === columns.length - 1}
              onClick={() => setActiveColumn(prev => Math.min(columns.length - 1, prev + 1))}
              className="h-8 w-8 ml-2"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </Tabs>
      </div>

      {/* Column Content */}
      <div className="flex-1 overflow-hidden">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="h-full p-4" {...swipeGesture}>
            {columns.map((column, index) => (
              <div
                key={column.id}
                className={`h-full ${index === activeColumn ? 'block' : 'hidden'}`}
              >
                <SortableContext items={leads.filter(lead => lead.stage === column.id).map(lead => String(lead.id))} strategy={verticalListSortingStrategy}>
                  <MobileKanbanColumn
                    column={column}
                    leads={leads}
                    onLeadClick={onLeadClick}
                    onAddLead={onAddLead}
                  />
                </SortableContext>
              </div>
            ))}
          </div>

          <DragOverlay>
            {draggedLead && (
              <MobileLeadCard lead={draggedLead} onClick={() => {}} />
            )}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Navigation Dots */}
      <div className="flex justify-center space-x-2 p-4">
        {columns.map((_, index) => (
          <button
            key={index}
            onClick={() => setActiveColumn(index)}
            className={`w-2 h-2 rounded-full transition-colors ${
              index === activeColumn ? 'bg-primary' : 'bg-muted-foreground/30'
            }`}
          />
        ))}
      </div>
    </div>
  );
};
