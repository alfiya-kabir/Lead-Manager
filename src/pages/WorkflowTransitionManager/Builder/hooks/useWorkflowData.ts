// This hook will manage the core graph state and loading existing workflows.
// It handles loading from backend or localStorage, saving to localStorage, and provides state for nodes, edges, workflow name/status, and loading state.

import { useState, useEffect, useMemo, useRef } from 'react';
import { useNodesState, useEdgesState } from '@xyflow/react';
import type { Node, Edge } from '@xyflow/react';
import type { Workflow, WorkflowNodeData } from '@/shared/schema';
import { WorkflowService } from '@/services/workflow-service';
import { useToast } from '@/contexts/ToastContext';

interface UseWorkflowDataProps {
  workflowId: string | number | null;
  action: string | null;
  fitView: any;
}

export function useWorkflowData({ workflowId, action, fitView }: UseWorkflowDataProps) {
  const [workflowName, setWorkflowName] = useState("Untitled Workflow");
  const [workflowStatus, setWorkflowStatus] = useState<string>("");
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<WorkflowNodeData>>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [isWorkflowLoading, setIsWorkflowLoading] = useState(false);
  const nodeIdCounter = useRef(0);
  const { info, error } = useToast();

  const storageKey = useMemo(() =>
    workflowId ? `procurement-workflow-id-${workflowId}` : "procurement-workflow-new",
    [workflowId]
  );

  // Load workflow setup (only once on ID or action change)
  useEffect(() => {
    // Prioritize loading from backend if ID is present
    if (workflowId && (action === "edit" || action === "view")) {
      const fetchWorkflow = async () => {
        setIsWorkflowLoading(true);
        try {
          const response = await WorkflowService.getWorkflowById(Number(workflowId));
          if (response.success && response.data?.uiMetadata) {
            const { uiMetadata } = response.data;
            setWorkflowName(response.data.name);
            setWorkflowStatus(response.data.status);

            // Properly map nodes with data field
            const mappedNodes = uiMetadata.nodes.map((n: any) => ({
              id: n.id,
              type: "workflowNode",
              position: n.position || { x: 0, y: 0 },
              data: {
                type: n.data?.type || n.type || "unknown",
                label: n.data?.label || n.label || "Unknown Node",
                description: n.data?.description || n.description || "",
                triggerId: n.data?.triggerId,
                actionId: n.data?.actionId,
                isPropertyEnable: n.data?.isPropertyEnable,
                activeHandle: n.data?.activeHandle,
                structuredConditions: n.data?.structuredConditions,
                isValid: n.data?.isValid ?? true,
                ...n.data, // Spread any additional fields from data
              }
            })) as Node<WorkflowNodeData>[];

            setNodes(mappedNodes);
            setEdges(uiMetadata.edges as Edge[]);

            // Update counter to avoid ID conflicts
            const maxId = Math.max(
              0,
              ...uiMetadata.nodes.map((n: any) => parseInt(n.id.replace('node-', '')) || 0)
            );
            nodeIdCounter.current = maxId + 1;

            setTimeout(() => fitView({ maxZoom: 1 }), 100);
          } else {
            error("Load Failed", "Failed to load workflow data from server.");
          }
        } catch (err) {
          error("Error", "An unexpected error occurred while fetching the workflow.");
        } finally {
          setIsWorkflowLoading(false);
        }
      };
      fetchWorkflow();
    } else {
      // Fallback to localStorage for new/untitled workflows
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        try {
          const workflow: Workflow = JSON.parse(saved);
          setWorkflowName(workflow.name);

          // Properly map nodes with data field
          const mappedNodes = workflow.nodes.map((n: any) => ({
            id: n.id,
            type: "workflowNode",
            position: n.position || { x: 0, y: 0 },
            data: {
              type: n.data?.type || n.type || "unknown",
              label: n.data?.label || n.label || "Unknown Node",
              description: n.data?.description || n.description || "",
              triggerId: n.data?.triggerId,
              actionId: n.data?.actionId,
              isPropertyEnable: n.data?.isPropertyEnable,
              activeHandle: n.data?.activeHandle,
              structuredConditions: n.data?.structuredConditions,
              isValid: n.data?.isValid ?? true,
              ...n.data,
            }
          })) as Node<WorkflowNodeData>[];

          setNodes(mappedNodes);

          const updatedEdges = (workflow.edges as Edge[]).map(edge => ({
            ...edge,
            type: "deletableEdge"
          }));
          setEdges(updatedEdges);

          // Update counter to avoid ID conflicts
          const maxId = Math.max(
            0,
            ...workflow.nodes.map((n: any) => parseInt(n.id.replace('node-', '')) || 0)
          );
          nodeIdCounter.current = maxId + 1;
          info("Previously saved workflow has been restored.");
          setTimeout(() => fitView({ maxZoom: 1 }), 100);
        } catch (err) {
        }
      }
    }
  }, [setNodes, setEdges, fitView, info, workflowId, action]);

  // Save to localStorage whenever workflow changes
  useEffect(() => {
    if (nodes.length > 0 || edges.length > 0) {
      const workflow: Workflow = {
        name: workflowName,
        nodes: nodes as any,
        edges: edges as any,
      };
      localStorage.setItem(storageKey, JSON.stringify(workflow));
    } else {
      // Remove from localStorage when workflow is empty
      localStorage.removeItem(storageKey);
    }
  }, [workflowName, nodes, edges, storageKey]);

  return {
    workflowName,
    setWorkflowName,
    workflowStatus,
    setWorkflowStatus,
    nodes,
    setNodes,
    onNodesChange,
    edges,
    setEdges,
    onEdgesChange,
    isWorkflowLoading,
    nodeIdCounter,
    storageKey
  };
}
