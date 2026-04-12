"use client";

import { useCallback } from "react";
import { ReactFlowProvider } from "@xyflow/react";
import { Header } from "@/components/workflow/header";
import { NodePanel } from "@/components/workflow/node-panel";
import { WorkflowCanvas } from "@/components/workflow/workflow-canvas";
import { ConfigPanel } from "@/components/workflow/config-panel";
import { ExecutionLog } from "@/components/workflow/execution-log";
import type { NodeTemplate } from "@/lib/workflow-types";

export default function DashboardPage() {
  const handleDragStart = useCallback(
    (event: React.DragEvent, template: NodeTemplate) => {
      event.dataTransfer.setData("application/reactflow", JSON.stringify(template));
      event.dataTransfer.effectAllowed = "move";
    },
    []
  );

  return (
    <ReactFlowProvider>
      <div className="h-screen flex flex-col bg-background">
        <Header />
        <div className="flex-1 flex overflow-hidden">
          <NodePanel onDragStart={handleDragStart} />
          <div className="flex-1 flex flex-col">
            <WorkflowCanvas />
            <ExecutionLog />
          </div>
          <ConfigPanel />
        </div>
      </div>
    </ReactFlowProvider>
  );
}
