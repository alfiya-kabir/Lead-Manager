import React from "react";
import { Card } from "@/components/ui/Card";
import {
  Lock,
} from "lucide-react";
import { TriggerIcon } from "./TriggerIcon";

interface NodeData {
  label: string;
  description: string;
  category?: string;
  key?: string; // For dynamic triggers
}

interface NodesCardListingProps {
  nodes: [string, NodeData][];
  onDragStart: (event: React.DragEvent, nodeType: string) => void;
  onNodeClick?: (nodeType: string) => void;
  isDisabled?: boolean;
  warning: (message: string) => void;
  isTrigger?: boolean;
}

export const NodesCardListing = ({
  nodes,
  onDragStart,
  onNodeClick,
  isDisabled = false,
  warning,
}: NodesCardListingProps) => {
  return (
    <div className="grid grid-cols-2 gap-2">
      {nodes.map(([type, meta]) => {
        return (
          <div key={type} className="relative group">
            {isDisabled && (
              <div
                className="absolute inset-0 z-10 cursor-not-allowed bg-background/50 rounded-lg"
                onClick={(e) => {
                  e.stopPropagation();
                  warning("Only one trigger is allowed. Remove the existing trigger to add another.");
                }}
              />
            )}
            <Card
              draggable={!isDisabled}
              onDragStart={(e) => onDragStart(e, type)}
              onClick={() => !isDisabled && onNodeClick?.(type)}
              className={`p-3 transition-all aspect-square flex flex-col items-center justify-center gap-2 text-center
                ${isDisabled
                  ? "cursor-not-allowed "
                  : "cursor-grab active:cursor-grabbing hover-elevate active-elevate-2 hover:shadow-md"
                }
`}
              data-testid={`card-draggable-${type}`}
            >
              <div className="w-8 h-8 rounded-md flex items-center justify-center">
                {isDisabled ? (
                  <Lock className="w-10 h-10 text-muted-foreground" />
                ) : (
                  <TriggerIcon triggerKey={meta.key || type} className="w-10 h-10 text-primary" />
                )}
              </div>
              <h4 className="text-xs text-foreground font-medium leading-tight">
                {meta.label}
              </h4>
            </Card>
          </div>
        );
      })}
    </div>
  );
};

export default NodesCardListing;
