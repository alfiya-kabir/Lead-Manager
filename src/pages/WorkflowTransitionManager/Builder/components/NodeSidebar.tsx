import { useState, useEffect, useMemo } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/Input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { Search, Loader2 } from "lucide-react";
import { nodeMetadata, type NodeType, triggerNodeTypes, actionNodeTypes } from "@/shared/schema";
import { useToast } from '@/contexts/ToastContext';
import { NodesCardListing } from "./NodesCardListing";
import { WorkflowService } from "@/services/workflow-service";
import { type WorkflowTrigger, type WorkflowAction } from "@/types/workflow-types";
import { useTranslation } from 'react-i18next';

interface NodeSidebarProps {
  onNodeClick?: (nodeType: string) => void;
  hasTriggerNode?: boolean;
  triggerId?: number | null;
  actions?: WorkflowAction[];
  isLoadingActions?: boolean;
  triggers?: WorkflowTrigger[];
  isLoadingTriggers?: boolean;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

export default function NodeSidebar({
  onNodeClick,
  hasTriggerNode = false,
  triggerId = null,
  actions = [],
  isLoadingActions = false,
  triggers = [],
  isLoadingTriggers = false,
  searchQuery = "",
  onSearchChange,
  activeTab = "triggers",
  onTabChange
}: NodeSidebarProps) {
  const { warning } = useToast();
  const { t } = useTranslation('workflow');

  // Auto-switch to actions tab when trigger node is added, but allow navigating back
  useEffect(() => {
    if (hasTriggerNode) {
      onTabChange?.("actions");
    }
  }, [hasTriggerNode, onTabChange]);

  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    const isTrigger = triggers.some(t => t.key === nodeType) || triggerNodeTypes.includes(nodeType as any);
    if (isTrigger && hasTriggerNode) {
      event.preventDefault();
      return;
    }
    event.dataTransfer.setData("application/xyflow", nodeType);
    event.dataTransfer.effectAllowed = "move";
  };

  const filteredNodes = Object.entries(nodeMetadata).filter(([_, meta]) =>
    meta.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    meta.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const dynamicTriggers: [string, any][] = useMemo(() => {
    return triggers
      .map(t => [t.key, { label: t.name, description: t.description, key: t.key, isPropertyEnable: t.isPropertyEnable }]);
  }, [triggers]);

  const dynamicActions: [string, any][] = useMemo(() => {
    return actions
      .map(a => [a.key, { label: a.name, description: a.description, key: a.key, isPropertyEnable: a.isPropertyEnable }] as [string, any]);
  }, [actions]);

  const logicNodes: [string, any][] = useMemo(() => {
    return Object.entries(nodeMetadata)
      .filter(([type, meta]) =>
        type === "condition" && (
          meta.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
          meta.description.toLowerCase().includes(searchQuery.toLowerCase())
        )
      )
      .map(([type, meta]) => [type, meta] as [string, any]);
  }, [searchQuery]);

  return (
    <div className="flex flex-col h-full bg-card border-b border-card-border">
      {/* <div className="p-4 border-b border-sidebar-border space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search steps..."
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            className=" h-9"
            data-testid="input-search-nodes"
          />
        </div>
      </div> */}

      <Tabs value={activeTab} onValueChange={onTabChange} className="flex-1 flex flex-col min-h-0 mt-2">
        <div className="px-4 pb-2">
          <TabsList className="w-full grid grid-cols-3">
            <TabsTrigger value="triggers" >{t('sidebar.tabs.triggers', 'Triggers')}</TabsTrigger>
            <TabsTrigger value="logic">{t('sidebar.tabs.logic', 'Logic')}</TabsTrigger>
            <TabsTrigger value="actions">{t('sidebar.tabs.actions', 'Actions')}</TabsTrigger>
          </TabsList>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-4 pt-0">
            <TabsContent value="triggers" className="mt-0 space-y-6">
              {isLoadingTriggers ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Loader2 className="w-8 h-8 animate-spin mb-2" />
                  <p className="text-sm">{t('sidebar.loadingTriggers', 'Loading triggers...')}</p>
                </div>
              ) : dynamicTriggers.length > 0 ? (
                <NodesCardListing
                  nodes={dynamicTriggers}
                  onDragStart={onDragStart}
                  onNodeClick={onNodeClick}
                  isDisabled={hasTriggerNode}
                  warning={warning}
                  isTrigger={true}
                />
              ) : (
                <div className="text-center py-12 text-muted-foreground text-sm">
                  {t('sidebar.noTriggersFound', 'No triggers found')}
                </div>
              )}
            </TabsContent>

            <TabsContent value="logic" className="mt-0 space-y-6">
              {logicNodes.length > 0 ? (
                <NodesCardListing
                  nodes={logicNodes}
                  onDragStart={onDragStart}
                  onNodeClick={onNodeClick}
                  isDisabled={false}
                  warning={warning}
                />
              ) : (
                <div className="text-center py-12 text-muted-foreground text-sm">
                  {t('sidebar.noLogicNodesFound', 'No logic nodes found')}
                </div>
              )}
            </TabsContent>

            <TabsContent value="actions" className="mt-0 space-y-6">
              {isLoadingActions ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Loader2 className="w-8 h-8 animate-spin mb-2" />
                  <p className="text-sm">{t('sidebar.loadingActions', 'Loading actions...')}</p>
                </div>
              ) : dynamicActions.length > 0 ? (
                <NodesCardListing
                  nodes={dynamicActions}
                  onDragStart={onDragStart}
                  onNodeClick={onNodeClick}
                  isDisabled={false}
                  warning={warning}
                />
              ) : (
                <div className="text-center py-12 text-muted-foreground text-sm">
                  {t('sidebar.noActionsFound', 'No actions found')}
                </div>
              )}
            </TabsContent>
          </div>
        </ScrollArea>
      </Tabs>
    </div>
  );
}
