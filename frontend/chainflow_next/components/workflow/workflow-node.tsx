"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Zap, GitBranch, Play, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { WorkflowNodeData } from "@/lib/workflow-types";
import { useWorkflowStore } from "@/lib/workflow-store";

const nodeIcons = {
  trigger: Zap,
  condition: GitBranch,
  action: Play,
};

const nodeColors = {
  trigger: {
    bg: "bg-emerald-500/20",
    border: "border-emerald-500/50",
    accent: "bg-emerald-500",
    text: "text-emerald-400",
  },
  condition: {
    bg: "bg-amber-500/20",
    border: "border-amber-500/50",
    accent: "bg-amber-500",
    text: "text-amber-400",
  },
  action: {
    bg: "bg-blue-500/20",
    border: "border-blue-500/50",
    accent: "bg-blue-500",
    text: "text-blue-400",
  },
};

function WorkflowNodeComponent({ id, data, selected }: NodeProps<WorkflowNodeData>) {
  const { nodeType, label, description } = data;
  const Icon = nodeIcons[nodeType];
  const colors = nodeColors[nodeType];
  const { deleteNode, execution } = useWorkflowStore();
  
  const isExecuting = execution.currentNodeId === id;
  const isExecuted = execution.executedNodes.includes(id);

  const getConfigPreview = () => {
    const config = data.config;
    if ("triggerType" in config) {
      if (config.triggerType === "price_change") {
        return `${config.asset} - ${config.threshold}% change`;
      }
      if (config.triggerType === "time_based") {
        return config.interval;
      }
      if (config.triggerType === "balance_change") {
        return `Threshold: $${config.threshold}`;
      }
    }
    if ("conditionType" in config) {
      if (config.conditionType === "price_comparison") {
        return `${config.asset} ${config.operator} $${config.value}`;
      }
      if (config.conditionType === "balance_threshold") {
        return `Balance ${config.operator} $${config.value}`;
      }
      if (config.conditionType === "market_conditions") {
        return `Market ${config.operator} ${config.value}%`;
      }
    }
    if ("actionType" in config) {
      if (config.actionType === "send_alert") {
        return config.message?.slice(0, 20) + "...";
      }
      if (config.actionType === "transfer_funds") {
        return `$${config.amount} → ${config.toAccount}`;
      }
      if (config.actionType === "execute_trade") {
        return `Buy ${config.amount} ${config.targetAsset}`;
      }
      if (config.actionType === "log_event") {
        return config.message?.slice(0, 20) + "...";
      }
    }
    return description;
  };

  return (
    <div
      className={cn(
        "relative min-w-[180px] rounded-lg border-2 p-3 shadow-lg transition-all duration-200",
        colors.bg,
        colors.border,
        selected && "ring-2 ring-primary ring-offset-2 ring-offset-background",
        isExecuting && "animate-pulse ring-2 ring-primary",
        isExecuted && !isExecuting && "opacity-60"
      )}
    >
      {nodeType !== "trigger" && (
        <Handle
          type="target"
          position={Position.Top}
          className="!h-3 !w-3 !border-2 !border-background !bg-muted-foreground"
        />
      )}
      
      <div className="flex items-start gap-3">
        <div className={cn("rounded-md p-2", colors.accent)}>
          <Icon className="h-4 w-4 text-background" />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-medium text-sm text-foreground truncate">
              {label}
            </h3>
            <button
              onClick={(e) => {
                e.stopPropagation();
                deleteNode(id);
              }}
              className="opacity-0 group-hover:opacity-100 hover:text-destructive transition-opacity p-1 rounded hover:bg-destructive/10"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
          <p className={cn("text-xs mt-0.5 truncate", colors.text)}>
            {getConfigPreview()}
          </p>
        </div>
      </div>
      
      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-3 !w-3 !border-2 !border-background !bg-muted-foreground"
      />
    </div>
  );
}

export const WorkflowNode = memo(WorkflowNodeComponent);
