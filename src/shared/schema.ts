import { z } from "zod";

// Workflow Node Types
export const nodeTypes = [
  "purchase_request",
  "manager_approval",
  "budget_validation",
  "vendor_selection",
  "po_creation",
  "goods_receipt",
  "invoice_processing",
  "payment_release",
  "condition",
] as const;

export const triggerNodeTypes = ["purchase_request"] as const;

export const actionNodeTypes = [
  "manager_approval",
  "budget_validation",
  "vendor_selection",
  "po_creation",
  "goods_receipt",
  "invoice_processing",
  "payment_release",
  "condition",
] as const;

export type NodeType = typeof nodeTypes[number];

// Node metadata for each type
export const nodeMetadata: Record<NodeType, { label: string; description: string; category: string }> = {
  purchase_request: {
    label: "Webhook",
    description: "Initiate procurement process",
    category: "Request",
  },
  manager_approval: {
    label: "Google Form",
    description: "Management review and approval",
    category: "Approval",
  },
  budget_validation: {
    label: "New Lead",
    description: "Validate budget availability",
    category: "Validation",
  },
  vendor_selection: {
    label: "External form",
    description: "Choose and qualify vendor",
    category: "Operations",
  },
  po_creation: {
    label: "PO Creation",
    description: "Generate purchase order",
    category: "Operations",
  },
  goods_receipt: {
    label: "Goods Receipt",
    description: "Confirm delivery of goods",
    category: "Operations",
  },
  invoice_processing: {
    label: "Hubspot",
    description: "Process vendor invoice",
    category: "Finance",
  },
  payment_release: {
    label: "Payment Release",
    description: "Release payment to vendor",
    category: "Finance",
  },
  condition: {
    label: "IF condition",
    description: "Route based on logical rules",
    category: "Logic",
  },
};

// Logic Filter Builder Schema
export const logicalOperatorSchema = z.enum(["AND", "OR"]);
export type LogicalOperator = z.infer<typeof logicalOperatorSchema>;

export const conditionSchema = z.object({
  id: z.string(),
  field: z.string(),
  operator: z.string(),
  value: z.string(),
  logic: logicalOperatorSchema.optional(),
});
export type Condition = z.infer<typeof conditionSchema>;

export const conditionGroupSchema = z.object({
  id: z.string(),
  logic: logicalOperatorSchema,
  conditions: z.array(conditionSchema),
});
export type ConditionGroup = z.infer<typeof conditionGroupSchema>;

export const structuredConditionsSchema = z.object({
  logic: logicalOperatorSchema,
  groups: z.array(conditionGroupSchema),
});
export type StructuredConditions = z.infer<typeof structuredConditionsSchema>;

// Workflow Node Data Schema
export const workflowNodeDataSchema = z.object({
  type: z.string(),
  label: z.string(),
  description: z.string().optional(),
  assignedDepartment: z.string().optional(),
  assignedApprover: z.string().optional(),
  slaDays: z.number().min(0).optional(),
  conditions: z.string().optional(),
  structuredConditions: structuredConditionsSchema.optional(),
  triggerId: z.number().optional(),
  actionId: z.number().optional(),
  isPropertyEnable: z.boolean().optional(),
  activeHandle: z.string().optional(),
  isValid: z.boolean().optional(),
}).passthrough();

export type WorkflowNodeData = z.infer<typeof workflowNodeDataSchema>;

// React Flow Node Schema
export const reactFlowNodeSchema = z.object({
  id: z.string(),
  type: z.literal("workflowNode"),
  position: z.object({
    x: z.number(),
    y: z.number(),
  }),
  data: workflowNodeDataSchema,
});

export type ReactFlowNode = z.infer<typeof reactFlowNodeSchema>;

// React Flow Edge Schema
export const reactFlowEdgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  sourceHandle: z.string().optional().nullable(),
  targetHandle: z.string().optional().nullable(),
  type: z.string().optional(),
  label: z.string().optional(),
  animated: z.boolean().optional(),
});

export type ReactFlowEdge = z.infer<typeof reactFlowEdgeSchema>;

// Workflow Schema (for save/load)
export const workflowSchema = z.object({
  name: z.string(),
  nodes: z.array(reactFlowNodeSchema),
  edges: z.array(reactFlowEdgeSchema),
});

export type Workflow = z.infer<typeof workflowSchema>;
