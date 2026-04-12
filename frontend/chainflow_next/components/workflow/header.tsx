"use client";

import { Play, Square, Save, Trash2, Workflow } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWorkflowStore } from "@/lib/workflow-store";
import { useCallback } from "react";
import { WorkflowsDialog } from "./workflows-dialog";
import { NodeLibraryDialog } from "./node-library-dialog";
import { toBackendWorkflow } from "@/lib/backend-workflow";

export function Header() {
  const {
    nodes,
    edges,
    execution,
    startExecution,
    stopExecution,
    addLog,
    clearWorkflow,
  } = useWorkflowStore();

  const runWorkflow = useCallback(async () => {
  if (nodes.length === 0) return;

  startExecution();
  addLog("system", "Preparing workflow for backend execution...");

  try {
    const backendWorkflow = toBackendWorkflow(nodes, edges);

    addLog("system", "Workflow converted successfully.");
    addLog("system", `Trigger type: ${backendWorkflow.trigger.type}`);
    addLog("system", `Actions prepared: ${backendWorkflow.actions.length}`);

    const response = await fetch("http://localhost:4000/api/workflow/run", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ workflow: backendWorkflow }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || "Backend workflow execution failed.");
    }

    for (const log of data.result.logs) {
      addLog("system", log);
    }
  } catch (error) {
    addLog(
      "system",
      error instanceof Error ? `Failed: ${error.message}` : "Failed: Unknown error"
    );
  } finally {
    stopExecution();
  }
}, [nodes, edges, startExecution, stopExecution, addLog]);

  const handleSave = useCallback(() => {
    const workflow = {
      nodes,
      edges,
      savedAt: new Date().toISOString(),
    };
    localStorage.setItem("chainflow-workflow", JSON.stringify(workflow));
    alert("Workflow saved!");
  }, [nodes, edges]);

  return (
    <header className="h-14 border-b border-border bg-card px-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-md bg-primary">
            <Workflow className="h-5 w-5 text-primary-foreground" />
          </div>
          <h1 className="text-lg font-semibold text-foreground">ChainFlow</h1>
        </div>
        <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
          Financial Automation
        </span>
      </div>

      <div className="flex items-center gap-2">
        <NodeLibraryDialog />
        <WorkflowsDialog />
        <Button
          variant="outline"
          size="sm"
          onClick={clearWorkflow}
          className="gap-2"
        >
          <Trash2 className="h-4 w-4" />
          Clear
        </Button>
        <Button variant="outline" size="sm" onClick={handleSave} className="gap-2">
          <Save className="h-4 w-4" />
          Save
        </Button>
        {execution.isRunning ? (
          <Button
            variant="destructive"
            size="sm"
            onClick={stopExecution}
            className="gap-2"
          >
            <Square className="h-4 w-4" />
            Stop
          </Button>
        ) : (
          <Button
            size="sm"
            onClick={runWorkflow}
            disabled={nodes.length === 0}
            className="gap-2"
          >
            <Play className="h-4 w-4" />
            Run Workflow
          </Button>
        )}
      </div>
    </header>
  );
}
