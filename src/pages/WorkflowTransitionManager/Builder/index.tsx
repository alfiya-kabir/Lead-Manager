import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import {
  ReactFlow,
  addEdge,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  MiniMap,
  ReactFlowProvider,
  useReactFlow,
  BackgroundVariant,
  type Node,
  type Edge,
  type Connection,
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
// import { useToast } from "@/hooks/use-toast";
import { useSearchParams } from "react-router-dom";


import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable";
import { nodeMetadata, type NodeType, type Workflow, type WorkflowNodeData, triggerNodeTypes, actionNodeTypes } from "@/shared/schema";
import WorkflowNode from "@/pages/WorkflowTransitionManager/Builder/components/WorkflowNode";
import NodeSidebar from "@/pages/WorkflowTransitionManager/Builder/components/NodeSidebar";
import WorkflowToolbar from "@/pages/WorkflowTransitionManager/Builder/components/WorkflowToolbar";
import PropertiesDrawer from "@/pages/WorkflowTransitionManager/Builder/components/PropertiesDrawer";
import SaveWorkflowDialog from "@/pages/WorkflowTransitionManager/Builder/components/SaveWorkflowDialog";
import LoadWorkflowDialog from "@/pages/WorkflowTransitionManager/Builder/components/LoadWorkflowDialog";
import ResetConfirmDialog from "@/pages/WorkflowTransitionManager/Builder/components/ResetConfirmDialog";
import { WorkflowService } from "@/services/workflow-service";
import { useToast } from '@/contexts/ToastContext'
import DeletableEdge from "@/pages/WorkflowTransitionManager/Builder/components/DeletableEdge";
import { WorkflowSkeleton } from "@/components/ui/Skeleton";
import { createNodeData } from "./utils/nodeUtils";

const nodeTypes = {
  workflowNode: WorkflowNode,
};

const edgeTypes = {
  deletableEdge: DeletableEdge,
};



import { useNodeLibrary } from "./hooks/useNodeLibrary";
import { useWorkflowData } from "./hooks/useWorkflowData";

function WorkflowBuilderContent({ workflowId: propWorkflowId, isViewMode, onSaveSuccess }: WorkflowBuilderProps) {
  const [selectedNode, setSelectedNode] = useState<Node<WorkflowNodeData> | null>(null);
  const [propertiesOpen, setPropertiesOpen] = useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [loadDialogOpen, setLoadDialogOpen] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition, fitView, zoomIn, zoomOut, getViewport } = useReactFlow();
  const { info, success, error } = useToast();
  const [searchParams] = useSearchParams();
  const workflowId = propWorkflowId || searchParams.get("id");
  const action = searchParams.get("action") || (propWorkflowId ? (isViewMode ? "view" : "edit") : null);

  const {
    workflowName, setWorkflowName,
    workflowStatus, setWorkflowStatus,
    nodes, setNodes, onNodesChange,
    edges, setEdges, onEdgesChange,
    isWorkflowLoading, nodeIdCounter, storageKey,
  } = useWorkflowData({ workflowId, action, fitView });

  const {
    triggers, actions,
    isLoadingTriggers, isLoadingActions,
    searchQuery, setSearchQuery,
    activeTab, setActiveTab,
    activeTriggerId, hasTriggerNode
  } = useNodeLibrary({ nodes });

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((eds) => addEdge({ ...connection, type: "deletableEdge", animated: true }, eds));
    },
    [setEdges]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData("application/xyflow");
      if (!type) return;

      const isStaticTrigger = triggerNodeTypes.includes(type as any);
      const isDynamicTrigger = triggers.some(t => t.key === type);
      const isTrigger = isStaticTrigger || isDynamicTrigger;

      if (isTrigger && hasTriggerNode) {
        info("Only one trigger node can be added to the workflow.");
        return;
      }

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const data = createNodeData(type, triggers, actions);

      const newNode: Node<WorkflowNodeData> = {
        id: `node-${nodeIdCounter.current++}`,
        type: "workflowNode",
        position,
        data,
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [screenToFlowPosition, setNodes, triggers, actions, hasTriggerNode, info]
  );

  const handleSidebarNodeClick = useCallback(
    (type: string) => {
      if (!reactFlowWrapper.current) return;

      const { top, left, width, height } = reactFlowWrapper.current.getBoundingClientRect();

      let position;
      if (selectedNode) {
        position = {
          x: selectedNode.position.x + 200,
          y: selectedNode.position.y,
        };
      } else if (nodes.length > 0) {
        const lastNode = nodes.reduce((prev, current) => (prev.position.x > current.position.x) ? prev : current);
        position = {
          x: lastNode.position.x + 200,
          y: lastNode.position.y,
        };
      } else {
        position = screenToFlowPosition({
          x: left + 200,
          y: top + height / 2,
        });
      }

      const data = createNodeData(type, triggers, actions);

      const newNodeId = `node-${nodeIdCounter.current++}`;
      const newNode: Node<WorkflowNodeData> = {
        id: newNodeId,
        type: "workflowNode",
        position,
        data,
      };

      setNodes((nds) => nds.concat(newNode));

      const currentNode = nodes.find(n => n.id === selectedNode?.id);
      if (currentNode) {
        const sourceHandle: string | undefined = currentNode.data.type === "condition"
          ? (currentNode.data.activeHandle || "true")
          : undefined;

        const newEdge: Edge = {
          id: `e${currentNode.id}-${newNodeId}`,
          source: currentNode.id,
          sourceHandle,
          target: newNodeId,
          type: "deletableEdge",
          animated: true,
        };
        setEdges((eds) => addEdge(newEdge, eds));
      }

      setSelectedNode(newNode);
      if (data.isPropertyEnable !== false) {
        setPropertiesOpen(true);
      }
    },
    [screenToFlowPosition, setNodes, selectedNode, setEdges, triggers, actions, nodes]
  );

  const onNodeClick = useCallback(
    (_event: React.MouseEvent, node: Node<WorkflowNodeData>) => {
      setSelectedNode(node);
      if (node.data.isPropertyEnable !== false) {
        setPropertiesOpen(true);
      }
    },
    []
  );

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
    setPropertiesOpen(false);
  }, []);

  const onUpdateNode = useCallback(
    (nodeId: string, data: WorkflowNodeData) => {
      setNodes((nds) => {
        const oldNode = nds.find((n) => n.id === nodeId);

        // Detect if the modified node is a trigger node and if its form selection changed
        const isTrigger = triggerNodeTypes.includes(data.type as any) || triggers.some(t => t.key === data.type);
        const formChanged = isTrigger && String(oldNode?.data.form || '') !== String(data.form || '');

        return nds.map((node) => {
          if (node.id === nodeId) {
            return { ...node, data };
          }

          // If the trigger form changed, invalidate and clear transition mappings 
          // in all other nodes to ensure data consistency.
          if (formChanged && node.data.transitions) {
            return {
              ...node,
              data: {
                ...node.data,
                transitions: [],
              },
            };
          }
          return node;
        });
      });
    },
    [setNodes, triggers]
  );

  const handleDeleteNode = useCallback(
    (nodeId: string) => {
      setNodes((nds) => nds.filter((node) => node.id !== nodeId));
      setEdges((eds) => eds.filter((edge) => edge.source !== nodeId && edge.target !== nodeId));
      setSelectedNode(null);
      setPropertiesOpen(false);

      // toast({
      //   title: "Node Deleted",
      //   description: "Workflow step has been removed.",
      // });
    },
    [setNodes, setEdges]
  );

  const handleSaveWorkflow = (filename: string) => {
    const workflow: Workflow = {
      name: workflowName,
      nodes: nodes as any,
      edges: edges as any,
    };

    const blob = new Blob([JSON.stringify(workflow, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${filename}.json`;
    link.click();
    URL.revokeObjectURL(url);

    // toast({
    //   title: "Workflow Saved",
    //   description: `${filename}.json has been downloaded.`,
    // });
  };

  function handleSaveAll(status: "DRAFT" | "PUBLISHED" = "PUBLISHED") {
    // Helper to extract non-metadata configuration fields from node data
    const extractConfig = (data: WorkflowNodeData) => {
      const {
        type,
        label,
        description,
        triggerId,
        actionId,
        isPropertyEnable,
        activeHandle,
        structuredConditions,
        ...config
      } = data;
      return config;
    };

    // 1. Identify the trigger node
    const triggerNode = nodes.find(node =>
      triggerNodeTypes.includes(node.data.type as any) ||
      triggers.some(t => t.key === node.data.type)
    );

    // 2. Format the trigger data
    const trigger = triggerNode ? {
      triggerId: triggerNode.data.triggerId || 1,
      key: triggerNode.data.type,
      config: extractConfig(triggerNode.data),
      next: edges.find(e => e.source === triggerNode.id)?.target || null,
      branches: null
    } : null;

    // 3. Format the steps (actions and conditions)
    const steps = nodes
      .filter(node => node.id !== triggerNode?.id)
      .map((node, index) => {
        const isCondition = node.data.type === "condition";
        const outEdges = edges.filter(e => e.source === node.id);

        const step: any = {
          type: isCondition ? "CONDITION" : "ACTION",
          name: node.data.label || node.data.type,
          config: isCondition ? {
            structuredConditions: node.data.structuredConditions || {
              logic: "AND",
              groups: []
            }
          } : {
            actionId: node.data.actionId,
            actionKey: node.data.type,
            parameters: extractConfig(node.data)
          },
          // Ensure both keys are present, use null if not applicable
          next: isCondition ? null : (outEdges[0]?.target || null),
          branches: isCondition ? {
            true: outEdges.find(e => e.sourceHandle === 'true')?.target || null,
            false: outEdges.find(e => e.sourceHandle === 'false')?.target || null,
          } : null
        };

        return step;
      });

    // 4. Construct final payload
    const payload = {
      name: workflowName,
      description: "Workflow Description",
      status: status,
      version: 1,
      trigger,
      steps,
      uiMetadata: {
        name: workflowName,
        nodes: nodes as any,
        edges: edges as any
      }
    };
    const saveWorkflow = async () => {
      try {
        const response = workflowId
          ? await WorkflowService.updateWorkflow(workflowId, payload)
          : await WorkflowService.saveWorkflow(payload);

        if (response.success) {
          success(
            "Success",
            response.message
          );

          // Clear current draft from localStorage after successful save
          localStorage.removeItem(storageKey);
          // Call the success callback if provided
          onSaveSuccess?.();
        } else {
          error("Save Failed", response.message || "An error occurred while saving the workflow.");
        }
      } catch (err: any) {
        error("Error", err.message || "Failed to connect to the server.");
      }
    };

    saveWorkflow();
  }


  const handleLoadWorkflow = (workflow: Workflow) => {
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
        ...n.data, // Spread any additional fields from data
      }
    })) as Node<WorkflowNodeData>[];

    setNodes(mappedNodes);

    const updatedEdges = (workflow.edges as Edge[]).map(edge => ({
      ...edge,
      type: "deletableEdge"
    }));
    setEdges(updatedEdges);

    // Update counter
    const maxId = Math.max(
      0,
      ...workflow.nodes.map(n => parseInt(n.id.replace('node-', '')) || 0)
    );
    nodeIdCounter.current = maxId + 1;

    setTimeout(() => fitView({ maxZoom: 1 }), 50);

    // toast({
    //   title: "Workflow Loaded",
    //   description: `${workflow.name} has been imported successfully.`,
    // });
  };

  const handleResetWorkflow = () => {
    setNodes([]);
    setEdges([]);
    setSelectedNode(null);
    setPropertiesOpen(false);
    setWorkflowName("Untitled Workflow");
    nodeIdCounter.current = 0;
    localStorage.removeItem(storageKey);
    localStorage.removeItem("formId");

    // toast({
    //   title: "Canvas Reset",
    //   description: "All nodes and connections have been cleared.",
    // });
  };

  const triggerFormId = useMemo(() => {
    // Resolve the active form ID from the trigger node for use in transition field mapping
    const triggerNode = nodes.find(node =>
      triggerNodeTypes.includes(node.data.type as any) ||
      triggers.some(t => t.key === node.data.type)
    );
    return triggerNode?.data?.form ? String(triggerNode.data.form) : null;
  }, [nodes, triggers]);

  if (isWorkflowLoading) {
    return <WorkflowSkeleton className="h-[calc(100vh-12rem)]" />;
  }

  return (
    <div className="h-[calc(100vh-12rem)] w-full flex flex-col overflow-hidden">
      {/* <div className={action === "view" ? "pointer-events-none opacity-50 flex-shrink-0" : "flex-shrink-0"}> */}
      <div className="flex-shrink-0">

        <WorkflowToolbar
          workflowName={workflowName}
          onWorkflowNameChange={setWorkflowName}
          onSaveAll={handleSaveAll}
          onSave={() => setSaveDialogOpen(true)}
          onLoad={() => setLoadDialogOpen(true)}
          onReset={() => setResetDialogOpen(true)}
          onZoomIn={() => zoomIn()}
          onZoomOut={() => zoomOut()}
          onFitView={() => fitView()}
          isSaveDisabled={nodes.some(node => node.data.isValid === false)}
          isReadOnly={action === "view"}
          status={workflowStatus}
        />
      </div>

      <ResizablePanelGroup direction="horizontal" className="flex-1">
        {action !== "view" && (
          <>
            <ResizablePanel defaultSize={20} minSize={15} maxSize={30}>
              <div className="h-full">
                <NodeSidebar
                  onNodeClick={handleSidebarNodeClick}
                  hasTriggerNode={hasTriggerNode}
                  triggerId={activeTriggerId as any}
                  actions={actions}
                  isLoadingActions={isLoadingActions}
                  triggers={triggers}
                  isLoadingTriggers={isLoadingTriggers}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  activeTab={activeTab}
                  onTabChange={setActiveTab}
                />
              </div>
            </ResizablePanel>

            <ResizableHandle withHandle />
          </>
        )}

        <ResizablePanel defaultSize={action === "view" ? 100 : 80} minSize={50}>
          <div ref={reactFlowWrapper} className="h-full w-full">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onDrop={onDrop}
              onDragOver={onDragOver}
              onNodeClick={onNodeClick}
              onPaneClick={onPaneClick}
              onNodesDelete={(deleted) => {
                if (deleted.some((n) => n.id === selectedNode?.id)) {
                  setSelectedNode(null);
                  setPropertiesOpen(false);
                }
              }}
              nodeTypes={nodeTypes}
              edgeTypes={edgeTypes}
              proOptions={{ hideAttribution: true }}
              defaultEdgeOptions={{
                animated: true,
                style: {
                  strokeDasharray: "5 5",
                  stroke: "#fbbf24",
                  strokeWidth: 2,
                },
                markerEnd: {
                  type: MarkerType.ArrowClosed,
                  color: "#fbbf24",
                },
              }}
              deleteKeyCode={action === "view" ? null : ["Backspace", "Delete"]}
              className="bg-background"
              data-testid="reactflow-canvas"
            >
              <Background
                variant={BackgroundVariant.Dots}
                gap={16}
                size={1}
                className="bg-background"
              />
              <Controls
                className="bg-card border border-card-border rounded-md shadow-sm"
                showInteractive={false}
              />
              <MiniMap
                className="bg-card border border-card-border rounded-md"
                nodeColor={(node) => {
                  const data = node.data as WorkflowNodeData;
                  const typeColors: Record<string, string> = {
                    purchase_request: "#8b5cf6",
                    manager_approval: "#3b82f6",
                    budget_validation: "#10b981",
                    payment_release: "#f59e0b",
                    condition: "#f97316",
                  };
                  return typeColors[data.type] || "#64748b";
                }}
                maskColor="rgba(0, 0, 0, 0.1)"
              />
            </ReactFlow>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>

      <PropertiesDrawer
        open={propertiesOpen}
        selectedNode={selectedNode}
        onOpenChange={setPropertiesOpen}
        onUpdateNode={onUpdateNode}
        onDeleteNode={handleDeleteNode}
        savedFormId={triggerFormId}
        isReadOnly={action === "view"}
      />

      <SaveWorkflowDialog
        open={saveDialogOpen}
        onOpenChange={setSaveDialogOpen}
        workflowName={workflowName}
        onSave={handleSaveWorkflow}
      />

      <LoadWorkflowDialog
        open={loadDialogOpen}
        onOpenChange={setLoadDialogOpen}
        onLoad={handleLoadWorkflow}
      />

      <ResetConfirmDialog
        open={resetDialogOpen}
        onOpenChange={setResetDialogOpen}
        onConfirm={handleResetWorkflow}
      />
    </div>
  );
}

export interface WorkflowBuilderProps {
  workflowId?: string | number;
  isViewMode?: boolean;
  onSaveSuccess?: () => void;
}

export default function WorkflowBuilder(props: WorkflowBuilderProps = {}) {
  return (
    <ReactFlowProvider>
      <WorkflowBuilderContent {...props} />
    </ReactFlowProvider>
  );
}
