import { nodeMetadata, actionNodeTypes } from "@/shared/schema";
import type { NodeType, WorkflowNodeData } from "@/shared/schema";

/**
 * Creates the data object for a new workflow node based on its type and available triggers/actions.
 * Whether you drag a node onto the canvas or click it in the sidebar, the system now calls this single utility: 
. This ensures that labels, descriptions, and metadata (like triggerId or actionId) are initialized identically every time
 */
export function createNodeData(
  type: string,
  triggers: any[],
  actions: any[]
): WorkflowNodeData {
  let label = "";
  let description = "";
  let triggerId: number | undefined = undefined;
  let actionId: number | undefined = undefined;
  let isPropertyEnable: boolean | undefined = undefined;

  // Check static node metadata first
  if (nodeMetadata[type as NodeType]) {
    label = nodeMetadata[type as NodeType].label;
    description = nodeMetadata[type as NodeType].description;
    
    // For static action nodes, assign a default actionId
    if (actionNodeTypes.includes(type as any)) {
      actionId = 1; 
    }
  } else {
    // Check dynamic triggers from API
    const trigger = triggers.find(t => t.key === type);
    if (trigger) {
      label = trigger.name || type;
      description = trigger.description || "";
      triggerId = trigger.id;
      isPropertyEnable = trigger.isPropertyEnable;
    } else {
      // Check dynamic actions from API
      const action = actions.find(a => a.key === type);
      if (action) {
        label = action.name || type;
        description = action.description || "";
        actionId = action.id;
        isPropertyEnable = action.isPropertyEnable;
      } else {
        label = type;
      }
    }
  }

  return {
    type: type as any,
    label,
    description,
    triggerId,
    actionId,
    isValid: isPropertyEnable === false, // Valid by default if no properties to configure
    isPropertyEnable
  };
}
