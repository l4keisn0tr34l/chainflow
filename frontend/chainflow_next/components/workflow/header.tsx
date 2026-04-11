"use client";

import { Play, Square, Save, Trash2, Workflow } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWorkflowStore } from "@/lib/workflow-store";
import { useCallback } from "react";

export function Header() {
  const {
    nodes,
    edges,
    execution,
    startExecution,
    stopExecution,
    executeStep,
    addLog,
    clearWorkflow,
  } = useWorkflowStore();

  const runWorkflow = useCallback(async () => {
    if (nodes.length === 0) return;

    startExecution();

    // Find trigger nodes (starting points)
    const triggerNodes = nodes.filter((node) => node.data.nodeType === "trigger");
    
    if (triggerNodes.length === 0) {
      addLog("system", "No trigger nodes found. Add a trigger to start.");
      stopExecution();
      return;
    }

    // Build adjacency list
    const adjacencyList = new Map<string, string[]>();
    edges.forEach((edge) => {
      if (!adjacencyList.has(edge.source)) {
        adjacencyList.set(edge.source, []);
      }
      adjacencyList.get(edge.source)!.push(edge.target);
    });

    // BFS execution simulation
    const visited = new Set<string>();
    const queue = triggerNodes.map((n) => n.id);

    const executeNext = async () => {
      if (queue.length === 0) {
        addLog("system", "Workflow execution completed");
        stopExecution();
        return;
      }

      const nodeId = queue.shift()!;
      if (visited.has(nodeId)) {
        await executeNext();
        return;
      }

      visited.add(nodeId);
      const node = nodes.find((n) => n.id === nodeId);
      
      if (node) {
        executeStep(nodeId);
        
        // Simulate execution based on node type
        const config = node.data.config;
        let message = "";
        
        if ("triggerType" in config) {
          if (config.triggerType === "price_change") {
            message = `Monitoring ${config.asset} for ${config.threshold}% change`;
          } else if (config.triggerType === "time_based") {
            message = `Scheduled trigger: ${config.interval}`;
          } else {
            message = `Monitoring balance threshold: $${config.threshold}`;
          }
        } else if ("conditionType" in config) {
          if (config.conditionType === "price_comparison") {
            message = `Checking if ${config.asset} ${config.operator} $${config.value}`;
          } else if (config.conditionType === "balance_threshold") {
            message = `Evaluating balance ${config.operator} $${config.value}`;
          } else {
            message = `Evaluating market conditions`;
          }
        } else if ("actionType" in config) {
          if (config.actionType === "send_alert") {
            message = `Alert sent: "${config.message}"`;
          } else if (config.actionType === "transfer_funds") {
            message = `Transferred $${config.amount} from ${config.fromAccount} to ${config.toAccount}`;
          } else if (config.actionType === "execute_trade") {
            message = `Executed trade: Buy ${config.amount} ${config.targetAsset}`;
          } else {
            message = `Logged: "${config.message}"`;
          }
        }
        
        addLog(nodeId, message);

        // Add connected nodes to queue
        const nextNodes = adjacencyList.get(nodeId) || [];
        queue.push(...nextNodes);
      }

      // Delay for visualization
      await new Promise((resolve) => setTimeout(resolve, 800));
      await executeNext();
    };

    await executeNext();
  }, [nodes, edges, startExecution, stopExecution, executeStep, addLog]);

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
