import { useCallback, useState, useRef } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  addEdge,
  useNodesState,
  useEdgesState,
  BackgroundVariant,
  type Connection,
  type Node,
  type Edge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { NODE_TYPES as NODE_DEFS } from '@/types/workflow';
import WorkflowNode from './WorkflowNode';
import NodePanel from './NodePanel';
import ConfigPanel from './ConfigPanel';
import TopBar from './TopBar';
import ExecutionLog, { type LogEntry } from './ExecutionLog';
import { toast } from 'sonner';

const nodeTypes = { workflowNode: WorkflowNode };

const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];

export default function WorkflowCanvas() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [workflowName, setWorkflowName] = useState('My Financial Workflow');
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [showLogs, setShowLogs] = useState(false);
  const idCounter = useRef(1);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: 'hsl(215, 15%, 35%)' } }, eds)),
    [setEdges]
  );

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
  }, []);

  const addNode = useCallback((typeId: string) => {
    const def = NODE_DEFS.find((n) => n.id === typeId);
    if (!def) return;
    const id = `node-${idCounter.current++}`;
    const newNode: Node = {
      id,
      type: 'workflowNode',
      position: { x: 250 + Math.random() * 200, y: 100 + Math.random() * 200 },
      data: {
        label: def.label,
        category: def.category,
        icon: def.icon,
        description: def.description,
        config: { ...def.defaultConfig },
      },
    };
    setNodes((nds) => [...nds, newNode]);
  }, [setNodes]);

  const updateNodeConfig = useCallback((nodeId: string, config: Record<string, unknown>) => {
    setNodes((nds) =>
      nds.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, config } } : n)
    );
    setSelectedNode((prev) => prev && prev.id === nodeId ? { ...prev, data: { ...prev.data, config } } : prev);
  }, [setNodes]);

  const deleteNode = useCallback((nodeId: string) => {
    setNodes((nds) => nds.filter((n) => n.id !== nodeId));
    setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
  }, [setNodes, setEdges]);

  const handleSave = useCallback(() => {
    const workflow = { name: workflowName, nodes, edges };
    localStorage.setItem('chainflow-workflow', JSON.stringify(workflow));
    toast.success('Workflow saved!');
  }, [workflowName, nodes, edges]);

  const runWorkflow = useCallback(async () => {
    if (nodes.length === 0) { toast.error('Add some nodes first'); return; }
    setIsRunning(true);
    setShowLogs(true);
    setLogs([]);

    // Build execution order via topological sort
    const sorted: string[] = [];
    const visited = new Set<string>();
    const adjacency = new Map<string, string[]>();
    nodes.forEach((n) => adjacency.set(n.id, []));
    edges.forEach((e) => adjacency.get(e.source)?.push(e.target));
    const roots = nodes.filter((n) => !edges.some((e) => e.target === n.id));
    const dfs = (id: string) => {
      if (visited.has(id)) return;
      visited.add(id);
      adjacency.get(id)?.forEach(dfs);
      sorted.unshift(id);
    };
    roots.forEach((r) => dfs(r.id));
    nodes.forEach((n) => dfs(n.id));

    // Clear executing state
    setNodes((nds) => nds.map((n) => ({ ...n, data: { ...n.data, executing: false, completed: false } })));

    for (const nodeId of sorted) {
      const node = nodes.find((n) => n.id === nodeId);
      if (!node) continue;
      const label = node.data.label as string;

      setNodes((nds) => nds.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, executing: true } } : n));
      setLogs((prev) => [...prev, { id: `${nodeId}-start`, nodeId, nodeLabel: label, status: 'running', message: 'Executing...', timestamp: new Date() }]);

      await new Promise((r) => setTimeout(r, 800 + Math.random() * 400));

      setNodes((nds) => nds.map((n) => n.id === nodeId ? { ...n, data: { ...n.data, executing: false, completed: true } } : n));
      setLogs((prev) => [...prev, { id: `${nodeId}-done`, nodeId, nodeLabel: label, status: 'success', message: 'Completed successfully', timestamp: new Date() }]);
    }

    setIsRunning(false);
    toast.success('Workflow execution complete!');
  }, [nodes, edges, setNodes]);

  return (
    <div className="flex flex-col h-screen w-full">
      <TopBar
        workflowName={workflowName}
        onNameChange={setWorkflowName}
        onSave={handleSave}
        onRun={runWorkflow}
        isRunning={isRunning}
      />
      <div className="flex flex-1 overflow-hidden relative">
        <NodePanel onAddNode={addNode} />

        <div className="flex-1 relative">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            fitView
            deleteKeyCode="Delete"
            className="bg-canvas"
          >
            <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="hsl(225, 15%, 15%)" />
            <Controls />
          </ReactFlow>

          <ExecutionLog logs={logs} visible={showLogs} onClose={() => setShowLogs(false)} />
        </div>

        {selectedNode && (
          <ConfigPanel
            node={selectedNode}
            onClose={() => setSelectedNode(null)}
            onUpdate={updateNodeConfig}
            onDelete={deleteNode}
          />
        )}
      </div>
    </div>
  );
}
