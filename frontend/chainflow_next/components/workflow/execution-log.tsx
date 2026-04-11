"use client";

import { useWorkflowStore } from "@/lib/workflow-store";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function ExecutionLog() {
  const { execution, nodes } = useWorkflowStore();

  const getNodeLabel = (nodeId: string) => {
    const node = nodes.find((n) => n.id === nodeId);
    return node?.data.label || nodeId;
  };

  if (execution.logs.length === 0) {
    return (
      <div className="border-t border-border bg-card p-4">
        <div className="flex items-center gap-2 mb-3">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-medium text-foreground">Execution Log</h3>
        </div>
        <p className="text-xs text-muted-foreground">
          Run your workflow to see execution logs here
        </p>
      </div>
    );
  }

  return (
    <div className="border-t border-border bg-card">
      <div className="flex items-center gap-2 p-4 pb-2">
        <Clock className="h-4 w-4 text-muted-foreground" />
        <h3 className="text-sm font-medium text-foreground">Execution Log</h3>
        {execution.isRunning && (
          <span className="text-xs text-primary animate-pulse">Running...</span>
        )}
      </div>
      <ScrollArea className="h-32 px-4 pb-4">
        <div className="space-y-2">
          {execution.logs.map((log, index) => (
            <div
              key={index}
              className={cn(
                "flex items-start gap-2 text-xs p-2 rounded-md",
                "bg-muted/50"
              )}
            >
              {log.message.includes("Error") || log.message.includes("Failed") ? (
                <XCircle className="h-3 w-3 text-destructive mt-0.5 shrink-0" />
              ) : (
                <CheckCircle2 className="h-3 w-3 text-primary mt-0.5 shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <span className="font-medium text-foreground">
                  {getNodeLabel(log.nodeId)}:
                </span>{" "}
                <span className="text-muted-foreground">{log.message}</span>
              </div>
              <span className="text-muted-foreground shrink-0">
                {log.timestamp.toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
