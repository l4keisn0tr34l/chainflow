import type { WorkflowNode, WorkflowEdge } from "@/lib/workflow-types";

type BackendTrigger =
  | { type: "manual" }
  | {
      type: "wallet_incoming_eth";
      chain: string;
      walletAddress: string;
      minAmountEth: number;
    };

type BackendAction =
  | {
      type: "telegram_notify";
      message: string;
    }
  | {
      type: "require_approval";
    }
  | {
      type: "swap";
      fromToken: string;
      toToken: string;
      percentage: number;
    };

export type BackendWorkflow = {
  id: string;
  name: string;
  description?: string;
  status: "draft" | "active" | "paused";
  trigger: BackendTrigger;
  actions: BackendAction[];
  executionMode: "manual_approval" | "auto";
  createdAt: string;
};

function getReachableNodeIdsFromTriggers(nodes: WorkflowNode[], edges: WorkflowEdge[]) {
  const triggerIds = nodes
    .filter((node) => node.data.nodeType === "trigger")
    .map((node) => node.id);

  const adjacency = new Map<string, string[]>();

  for (const edge of edges) {
    if (!adjacency.has(edge.source)) adjacency.set(edge.source, []);
    adjacency.get(edge.source)!.push(edge.target);
  }

  const visited = new Set<string>();
  const queue = [...triggerIds];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current)) continue;
    visited.add(current);

    const next = adjacency.get(current) || [];
    queue.push(...next);
  }

  return visited;
}

export function toBackendWorkflow(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[]
): BackendWorkflow {
  if (nodes.length === 0) {
    throw new Error("No nodes found in workflow.");
  }

  const triggerNode = nodes.find((node) => node.data.nodeType === "trigger");
  if (!triggerNode) {
    throw new Error("You need at least one trigger node.");
  }

  const reachableNodeIds = getReachableNodeIdsFromTriggers(nodes, edges);

  const reachableActionNodes = nodes.filter(
    (node) => reachableNodeIds.has(node.id) && node.data.nodeType === "action"
  );

  if (reachableActionNodes.length === 0) {
    throw new Error("You need at least one action node connected to a trigger.");
  }

  let trigger: BackendTrigger = { type: "manual" };

  const triggerConfig = triggerNode.data.config;
  if ("triggerType" in triggerConfig && triggerConfig.triggerType === "wallet_activity") {
    trigger = {
      type: "wallet_incoming_eth",
      chain: "ethereum-sepolia",
      walletAddress: triggerConfig.walletAddress || "0xYourDemoWalletAddress",
      minAmountEth: typeof triggerConfig.threshold === "number" ? triggerConfig.threshold : 0.1,
    };
  }

  const actions: BackendAction[] = [];

  for (const node of reachableActionNodes) {
    const config = node.data.config;

    if (!("actionType" in config)) continue;

    if (config.actionType === "send_telegram") {
      actions.push({
        type: "telegram_notify",
        message: config.message || "Workflow notification",
      });
      continue;
    }

    if (config.actionType === "send_alert") {
      actions.push({
        type: "telegram_notify",
        message: config.message || "Alert triggered",
      });
      continue;
    }

    if (config.actionType === "swap_tokens") {
      actions.push({
        type: "swap",
        fromToken: config.fromAsset || "ETH",
        toToken: config.targetAsset || "USDC",
        percentage: typeof config.amount === "number" ? config.amount : 50,
      });
      continue;
    }
  }

  if (actions.length === 0) {
    throw new Error(
      "No supported action nodes found. Supported right now: Send Telegram, Send Alert, Swap Tokens."
    );
  }

  return {
    id: `frontend-${Date.now()}`,
    name: "Canvas Workflow",
    description: "Generated from frontend canvas",
    status: "active",
    trigger,
    actions,
    executionMode: "auto",
    createdAt: new Date().toISOString(),
  };
}