"use client";

import { create } from "zustand";
import type { WorkflowNode, WorkflowEdge, WorkflowNodeData } from "./workflow-types";
import {
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  type OnNodesChange,
  type OnEdgesChange,
  type Connection,
} from "@xyflow/react";

interface ExecutionState {
  isRunning: boolean;
  currentNodeId: string | null;
  executedNodes: string[];
  logs: Array<{ timestamp: Date; nodeId: string; message: string }>;
}

interface WorkflowStore {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  selectedNodeId: string | null;
  execution: ExecutionState;
  
  // Node operations
  onNodesChange: OnNodesChange<WorkflowNode>;
  onEdgesChange: OnEdgesChange<WorkflowEdge>;
  onConnect: (connection: Connection) => void;
  addNode: (node: WorkflowNode) => void;
  updateNodeData: (nodeId: string, data: Partial<WorkflowNodeData>) => void;
  deleteNode: (nodeId: string) => void;
  setSelectedNode: (nodeId: string | null) => void;
  
  // Workflow operations
  setWorkflow: (nodes: WorkflowNode[], edges: WorkflowEdge[]) => void;
  clearWorkflow: () => void;
  
  // Execution operations
  startExecution: () => void;
  stopExecution: () => void;
  executeStep: (nodeId: string) => void;
  addLog: (nodeId: string, message: string) => void;
  clearLogs: () => void;
}

export const useWorkflowStore = create<WorkflowStore>((set, get) => ({
  nodes: [],
  edges: [],
  selectedNodeId: null,
  execution: {
    isRunning: false,
    currentNodeId: null,
    executedNodes: [],
    logs: [],
  },

  onNodesChange: (changes) => {
    set({
      nodes: applyNodeChanges(changes, get().nodes),
    });
  },

  onEdgesChange: (changes) => {
    set({
      edges: applyEdgeChanges(changes, get().edges),
    });
  },

  onConnect: (connection) => {
    set({
      edges: addEdge(
        { ...connection, animated: true, style: { stroke: "#4ade80" } },
        get().edges
      ),
    });
  },

  addNode: (node) => {
    set({
      nodes: [...get().nodes, node],
    });
  },

  updateNodeData: (nodeId, data) => {
    set({
      nodes: get().nodes.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, ...data } }
          : node
      ),
    });
  },

  deleteNode: (nodeId) => {
    set({
      nodes: get().nodes.filter((node) => node.id !== nodeId),
      edges: get().edges.filter(
        (edge) => edge.source !== nodeId && edge.target !== nodeId
      ),
      selectedNodeId: get().selectedNodeId === nodeId ? null : get().selectedNodeId,
    });
  },

  setSelectedNode: (nodeId) => {
    set({ selectedNodeId: nodeId });
  },

  setWorkflow: (nodes, edges) => {
    set({ nodes, edges });
  },

  clearWorkflow: () => {
    set({
      nodes: [],
      edges: [],
      selectedNodeId: null,
      execution: {
        isRunning: false,
        currentNodeId: null,
        executedNodes: [],
        logs: [],
      },
    });
  },

  startExecution: () => {
    set({
      execution: {
        ...get().execution,
        isRunning: true,
        currentNodeId: null,
        executedNodes: [],
        logs: [],
      },
    });
  },

  stopExecution: () => {
    set({
      execution: {
        ...get().execution,
        isRunning: false,
        currentNodeId: null,
      },
    });
  },

  executeStep: (nodeId) => {
    set({
      execution: {
        ...get().execution,
        currentNodeId: nodeId,
        executedNodes: [...get().execution.executedNodes, nodeId],
      },
    });
  },

  addLog: (nodeId, message) => {
    set({
      execution: {
        ...get().execution,
        logs: [
          ...get().execution.logs,
          { timestamp: new Date(), nodeId, message },
        ],
      },
    });
  },

  clearLogs: () => {
    set({
      execution: {
        ...get().execution,
        logs: [],
      },
    });
  },
}));
