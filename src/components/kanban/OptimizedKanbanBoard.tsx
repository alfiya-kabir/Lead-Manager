import React, { useMemo, useState, useCallback } from 'react';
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
import { useVirtualization, useDebounce } from '@/hooks/usePerformance';
import { withPerformanceMonitoring } from '@/components/perfomance/PerfomanceMonitor';
import type { KanbanColumn, KanbanLead } from './LeadKanbanBoard';

interface OptimizedKanbanBoardProps {
  leads: KanbanLead[];
  columns: KanbanColumn[];
  onLeadMove: (leadId: string, fromStage: string, toStage: string) => void;
  onLeadClick: (lead: KanbanLead) => void;
  onAddLead: (stage: string) => void;
  className?: string;
  enableVirtualization?: boolean;
  itemHeight?: number;
  containerHeight?: number;
}

// Memoized lead card component
const OptimizedLeadCard = React.memo<{
  lead: KanbanLead;
  onClick: (lead: KanbanLead) => void;
}>(({ lead, onClick }) => {
  const handleClick = useCallback(() => {
    onClick(lead);
  }, [lead, onClick]);

  const formatCurrency = useCallback((value: number) => {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
    return `$${value.toLocaleString()}`;
  }, []);

  return (
    <div
      className="p-3 bg-white rounded-lg shadow-sm border border-gray-200 cursor-pointer hover:shadow-md transition-shadow"
      onClick={handleClick}
      role="button"
      tabIndex={0}
      aria-label={`Lead: ${lead.firstName || ''} ${lead.lastName || ''} from ${lead.company || 'No Company'}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-sm truncate">
            {lead.firstName || ''} {lead.lastName || ''}
          </h4>
          <p className="text-xs text-gray-600 truncate">
            {lead.company || 'No Company'}
          </p>
        </div>
        <div className={`text-xs px-2 py-1 rounded ${
          lead.priority === 'high' ? 'bg-red-100 text-red-800' :
          lead.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
          'bg-green-100 text-green-800'
        }`}>
          {lead.priority}
        </div>
      </div>
      
      <div className="flex items-center justify-between text-xs">
        <span className="text-green-600 font-medium">
          {formatCurrency(lead.dealValue)}
        </span>
        <span className="text-gray-500">
          Score: {lead.leadScore || lead.score || 0}
        </span>
      </div>
      
      {lead.tags && lead.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {lead.tags.slice(0, 2).map((tag, index) => (
            <span
              key={index}
              className="text-xs bg-gray-100 text-gray-700 px-1 py-0.5 rounded"
            >
              {tag}
            </span>
          ))}
          {lead.tags.length > 2 && (
            <span className="text-xs text-gray-500">
              +{lead.tags.length - 2}
            </span>
          )}
        </div>
      )}
    </div>
  );
});

OptimizedLeadCard.displayName = 'OptimizedLeadCard';

// Memoized column component with virtualization
const OptimizedKanbanColumn = React.memo<{
  column: KanbanColumn;
  leads: KanbanLead[];
  onLeadClick: (lead: KanbanLead) => void;
  onAddLead: (stage: string) => void;
  enableVirtualization: boolean;
  itemHeight: number;
  containerHeight: number;
}>(({ column, leads, onLeadClick, onAddLead, enableVirtualization, itemHeight, containerHeight }) => {
  const columnLeads = useMemo(() => 
    leads.filter(lead => lead.stage === column.id || String(lead.stage) === column.id), 
    [leads, column.id]
  );

  const {
    visibleItems,
    totalHeight,
    offsetY,
    onScroll
  } = useVirtualization(columnLeads, itemHeight, containerHeight);

  const handleAddLead = useCallback(() => {
    onAddLead(column.id);
  }, [column.id, onAddLead]);

  const totalValue = useMemo(() => 
    columnLeads.reduce((sum, lead) => sum + lead.dealValue, 0),
    [columnLeads]
  );

  const formatCurrency = useCallback((value: number) => {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
    return `$${value.toLocaleString()}`;
  }, []);

  return (
    <div className="flex-shrink-0 w-80 bg-gray-50 rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${column.color}`} />
          <h3 className="font-medium text-sm">{column.title}</h3>
          <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded">
            {columnLeads.length}
          </span>
        </div>
        <button
          onClick={handleAddLead}
          className="text-gray-500 hover:text-gray-700 p-1"
          aria-label={`Add lead to ${column.title}`}
        >
          +
        </button>
      </div>

      {totalValue > 0 && (
        <div className="text-xs text-gray-600 mb-3">
          Total: {formatCurrency(totalValue)}
        </div>
      )}

      <SortableContext items={columnLeads.map(lead => lead.id)} strategy={verticalListSortingStrategy}>
        <div
          className="space-y-2 overflow-y-auto"
          style={{ height: containerHeight }}
          onScroll={enableVirtualization ? onScroll : undefined}
        >
          {enableVirtualization ? (
            <div style={{ height: totalHeight, position: 'relative' }}>
              <div style={{ transform: `translateY(${offsetY}px)` }}>
                {visibleItems.map((lead) => (
                  <div key={lead.id} style={{ height: itemHeight }} className="mb-2">
                    <OptimizedLeadCard lead={lead} onClick={onLeadClick} />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            columnLeads.map((lead) => (
              <OptimizedLeadCard key={lead.id} lead={lead} onClick={onLeadClick} />
            ))
          )}
        </div>
      </SortableContext>
    </div>
  );
});

OptimizedKanbanColumn.displayName = 'OptimizedKanbanColumn';

const OptimizedKanbanBoardComponent: React.FC<OptimizedKanbanBoardProps> = ({
  leads,
  columns,
  onLeadMove,
  onLeadClick,
  onAddLead,
  className = '',
  enableVirtualization = false,
  itemHeight = 120,
  containerHeight = 600
}) => {
  const [draggedLead, setDraggedLead] = useState<KanbanLead | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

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

  const filteredLeads = useMemo(() => {
    if (!debouncedSearchTerm) return leads;
    
    const term = debouncedSearchTerm.toLowerCase();
    return leads.filter(lead => 
      (lead.firstName ?? '').toLowerCase().includes(term) ||
      (lead.lastName ?? '').toLowerCase().includes(term) ||
      (lead.company ?? '').toLowerCase().includes(term) ||
      lead.email.toLowerCase().includes(term)
    );
  }, [leads, debouncedSearchTerm]);

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const leadId = event.active.id as string;
    const lead = leads.find(l => String(l.id) === leadId);
    setDraggedLead(lead || null);
  }, [leads]);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over || !draggedLead) {
      setDraggedLead(null);
      return;
    }

    const fromStage = draggedLead.stage ?? '';
    const toStage = over.id as string;

    if (fromStage !== toStage) {
      onLeadMove(String(active.id), fromStage, toStage);
    }

    setDraggedLead(null);
  }, [draggedLead, onLeadMove]);

  return (
    <div className={`h-full flex flex-col ${className}`} role="main" aria-label="Lead management board">
      {/* Search Filter */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search leads..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          aria-label="Search leads"
        />
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex-1 overflow-x-auto">
          <div className="flex space-x-4 h-full pb-4">
            {columns.map((column) => (
              <OptimizedKanbanColumn
                key={column.id}
                column={column}
                leads={filteredLeads}
                onLeadClick={onLeadClick}
                onAddLead={onAddLead}
                enableVirtualization={enableVirtualization}
                itemHeight={itemHeight}
                containerHeight={containerHeight}
              />
            ))}
          </div>
        </div>

        <DragOverlay>
          {draggedLead && (
            <OptimizedLeadCard lead={draggedLead} onClick={() => {}} />
          )}
        </DragOverlay>
      </DndContext>
    </div>
  );
};

export const OptimizedKanbanBoard = withPerformanceMonitoring(
  OptimizedKanbanBoardComponent,
  'OptimizedKanbanBoard'
);