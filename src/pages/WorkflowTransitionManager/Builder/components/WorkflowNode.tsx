import { memo } from "react";
import { Handle, Position, type NodeProps, type Node } from "@xyflow/react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import {
  AlertCircle,
  Trash2,
  GitBranch,
  type LucideIcon
} from "lucide-react";
import { useReactFlow } from "@xyflow/react";
import type { WorkflowNodeData, NodeType } from "@/shared/schema";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { TriggerIcon, triggerIconMap } from "./TriggerIcon";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

// Icons are now centrally managed in TriggerIcon.tsx

const nodeColors: Record<string, string> = {
  // Triggers
  new_lead_created: "bg-emerald-500",
  lead_status_changed: "bg-blue-500",

  // Actions
  send_email: "bg-emerald-500",
  send_notification: "bg-amber-500",
  create_task: "bg-purple-500",
  add_tag: "bg-indigo-500",
  add_note: "bg-violet-400",
  update_lead: "bg-slate-500",
  field_mappings: "bg-cyan-500",
  transition: "bg-blue-500",
  call_webhook: "bg-violet-500",
  delay_action: "bg-blue-400",
  send_sms: "bg-green-500",
  save_external_leads: "bg-yellow-500",

  // Legacy Integrations (keep common ones if needed)
  hubspot: "bg-blue-600",
  google_form: "bg-blue-500",
  webhook: "bg-violet-500",
  external_form: "bg-slate-400",
  condition: "bg-orange-500",
};

function WorkflowNode({ id, data, selected }: NodeProps<Node<WorkflowNodeData>>) {
  const { t } = useTranslation("workflow");
  const { deleteElements, setNodes } = useReactFlow();
  const [searchParams] = useSearchParams();
  const action = searchParams.get("action");
  const isTriggerInMap = !!triggerIconMap[data.type];
  const colorClass = nodeColors[data.type] || (isTriggerInMap ? "bg-violet-500" : "bg-gray-500");

  const onDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (action !== "view") {
      deleteElements({ nodes: [{ id }] });
    }
  };

  const onHandleClick = (handleId: string) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === id
          ? {
            ...node,
            data: {
              ...node.data,
              activeHandle: node.data.activeHandle === handleId ? undefined : handleId
            }
          }
          : node
      )
    );
  };


  return (
    <div className="flex flex-col items-center group">
      <div className="relative">
        {/* Target Handle (Left) */}
        <Handle
          type="target"
          position={Position.Left}
          className="!w-2 !h-2 !bg-primary !border-none !opacity-0 group-hover:!opacity-100 transition-opacity"
        />

        {/* Main Icon Container */}
        <div
          className={cn(
            "w-16 h-16 rounded-[12px] flex items-center justify-center shadow-lg transition-all",
            colorClass,
            selected ? "ring-4 ring-primary ring-opacity-50" : "hover:scale-105",
            data.type === "condition" && "rotate-45"
          )}
          data-testid={`node-${data.type}`}
        >
          <div className={cn(data.type === "condition" && "-rotate-45")}>
            <TriggerIcon triggerKey={data.type} className="w-9 h-9 text-white" />
          </div>
        </div>

        {/* Validation Error Icon */}
        {data.isValid === false && (
          <div className="absolute -top-2 -left-2 w-6 h-6 bg-white border-2 border-red-500 text-red-500 rounded-full flex items-center justify-center shadow-md z-20 animate-pulse">
            <AlertCircle className="w-4 h-4" />
          </div>
        )}

        {/* Delete Button */}
        {action !== "view" && (
          <button
            onClick={onDelete}
            className={cn(
              "absolute -top-2 -right-2 w-7 h-7 bg-red-500 text-white rounded-full flex items-center justify-center shadow-md",
              "opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 active:scale-95 z-20"
            )}
            title={t("node.deleteStepTooltip", "Delete step")}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}

        {/* Source Handle (Right) */}
        {data.type === "condition" ? (
          <>
            <div 
              className={cn(
                "absolute -right-10 top-2 flex items-center gap-1 group/true cursor-pointer p-1 rounded hover:bg-emerald-50 transition-colors",
                data.activeHandle === "true" && "bg-emerald-100 ring-1 ring-emerald-500"
              )}
              onClick={() => {
                onHandleClick("true");
              }}
            >
              <span className={cn(
                "text-[10px] font-bold text-emerald-600 transition-opacity",
                data.activeHandle === "true" ? "opacity-100" : "opacity-0 group-hover/true:opacity-100"
              )}>{t("node.true", "True")}</span>
              <Handle
                type="source"
                position={Position.Right}
                id="true"
                className={cn(
                  "!w-3 !h-3 !bg-emerald-500 !border-2 !border-white shadow-sm !static",
                  data.activeHandle === "true" && "!scale-125 transition-transform"
                )}
              />
            </div>
            <div 
              className={cn(
                "absolute -right-10 bottom-2 flex items-center gap-1 group/false cursor-pointer p-1 rounded hover:bg-red-50 transition-colors",
                data.activeHandle === "false" && "bg-red-100 ring-1 ring-red-500"
              )}
              onClick={() => {
                onHandleClick("false");
              }}
            >
              <span className={cn(
                "text-[10px] font-bold text-red-600 transition-opacity",
                data.activeHandle === "false" ? "opacity-100" : "opacity-0 group-hover/false:opacity-100"
              )}>{t("node.false", "False")}</span>
              <Handle
                type="source"
                position={Position.Right}
                id="false"
                className={cn(
                  "!w-3 !h-3 !bg-red-500 !border-2 !border-white shadow-sm !static",
                  data.activeHandle === "false" && "!scale-125 transition-transform"
                )}
              />
            </div>
          </>
        ) : (
          <Handle
            type="source"
            position={Position.Right}
            className="!w-2 !h-2 !bg-primary !border-none !opacity-0 group-hover:!opacity-100 transition-opacity !-right-1"
            data-testid="handle-source"
          />
        )}
      </div>

      {/* Content below the container */}
      <div className="mt-3 text-center w-32">
        <h3 className="text-sm font-bold text-foreground leading-tight truncate">
          {data.label}
        </h3>
        {data.description && (
          <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-1 font-medium">
            {data.description}
          </p>
        )}
      </div>
    </div>
  );
}

export default memo(WorkflowNode);
