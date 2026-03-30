// This hook manages the state and logic for the node library in the workflow builder.
// It handles loading available triggers and actions from the backend, managing search queries, and determining which triggers/actions to show based on the current workflow nodes.

import { useState, useEffect, useMemo } from 'react';
import type { Node } from '@xyflow/react';
import type { WorkflowNodeData } from '@/shared/schema';
import { triggerNodeTypes } from '@/shared/schema';
import { WorkflowService } from '@/services/workflow-service';

interface UseNodeLibraryProps {
  nodes: Node<WorkflowNodeData>[];
}

export function useNodeLibrary({ nodes }: UseNodeLibraryProps) {
  const [triggers, setTriggers] = useState<any[]>([]);
  const [actions, setActions] = useState<any[]>([]);
  const [isLoadingActions, setIsLoadingActions] = useState(false);
  const [isLoadingTriggers, setIsLoadingTriggers] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("triggers");

  const activeTriggerId = useMemo(() => {
    const triggerNode = nodes.find(node =>
      triggerNodeTypes.includes(node.data.type as any) ||
      triggers.some(t => t.key === node.data.type)
    );

    if (triggerNode) {
      const trigger = triggers.find(t => t.key === triggerNode.data.type);
      return trigger?.id || null;
    }
    return null;
  }, [nodes, triggers]);

  const hasTriggerNode = useMemo(() => {
    return nodes.some(node => {
      const type = node.data.type;
      return triggerNodeTypes.includes(type as any) || triggers.some(t => t.key === type);
    });
  }, [nodes, triggers]);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Reset search when tab changes
  useEffect(() => {
    setSearchQuery("");
    setDebouncedSearchQuery(""); // Immediately clear debounced state to prevent stale API calls
  }, [activeTab]);

  // Load triggers based on search query (only if triggers tab is active and no trigger exists yet)
  useEffect(() => {
    const fetchTriggers = async () => {
      if (activeTab !== "triggers" || hasTriggerNode) return;

      setIsLoadingTriggers(true);
      try {
        const response = await WorkflowService.getWorkflowTriggers(0, 10, debouncedSearchQuery);
        if (response.success && response.data?.content) {
          setTriggers(response.data.content);
        }
      } catch (err) {
      } finally {
        setIsLoadingTriggers(false);
      }
    };

    fetchTriggers();
  }, [debouncedSearchQuery, activeTab, hasTriggerNode]);

  // Fetch actions when triggerId or search query changes (only if actions tab is active)
  useEffect(() => {
    const fetchActions = async () => {
      if (activeTab !== "actions" || !activeTriggerId) {
        if (!activeTriggerId) setActions([]);
        return;
      }
      setIsLoadingActions(true);
      try {
        const response = await WorkflowService.getActionsByTriggerId(activeTriggerId, debouncedSearchQuery);
        if (response.success && response.data) {
          setActions(response.data);
        }
      } catch (err) {
      } finally {
        setIsLoadingActions(false);
      }
    };

    fetchActions();
  }, [activeTriggerId, debouncedSearchQuery, activeTab]);

  return {
    triggers,
    actions,
    isLoadingTriggers,
    isLoadingActions,
    searchQuery,
    setSearchQuery,
    debouncedSearchQuery,
    activeTab,
    setActiveTab,
    activeTriggerId,
    hasTriggerNode
  };
}
