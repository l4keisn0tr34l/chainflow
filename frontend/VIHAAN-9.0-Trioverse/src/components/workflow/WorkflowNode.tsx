import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import {
  TrendingUp, Clock, Wallet, GitBranch, Scale, BarChart3,
  Bell, ArrowRightLeft, Zap, FileText,
} from 'lucide-react';
import type { NodeCategory } from '@/types/workflow';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  TrendingUp, Clock, Wallet, GitBranch, Scale, BarChart3,
  Bell, ArrowRightLeft, Zap, FileText,
};

const categoryStyles: Record<NodeCategory, string> = {
  trigger: 'border-node-trigger/30 bg-gradient-to-br from-node-trigger-bg to-card',
  condition: 'border-node-condition/30 bg-gradient-to-br from-node-condition-bg to-card',
  action: 'border-node-action/30 bg-gradient-to-br from-node-action-bg to-card',
};

const categoryAccent: Record<NodeCategory, string> = {
  trigger: 'text-node-trigger',
  condition: 'text-node-condition',
  action: 'text-node-action',
};

const categoryHandleColor: Record<NodeCategory, string> = {
  trigger: 'hsl(160, 60%, 44%)',
  condition: 'hsl(40, 80%, 52%)',
  action: 'hsl(220, 80%, 62%)',
};

interface WorkflowNodeData {
  label: string;
  category: NodeCategory;
  icon: string;
  description: string;
  config: Record<string, unknown>;
  executing?: boolean;
  completed?: boolean;
  [key: string]: unknown;
}

function WorkflowNode({ data, selected }: NodeProps) {
  const d = data as unknown as WorkflowNodeData;
  const Icon = iconMap[d.icon] || TrendingUp;
  const category = d.category as NodeCategory;
  const handleColor = categoryHandleColor[category];

  return (
    <div
      className={`
        relative min-w-[170px] max-w-[200px] rounded-xl border px-3 py-2.5 transition-all duration-200
        shadow-md shadow-black/20
        ${categoryStyles[category]}
        ${selected ? 'ring-1 ring-primary/60 ring-offset-1 ring-offset-background border-primary/40' : ''}
        ${d.executing ? 'node-executing' : ''}
        ${d.completed ? 'node-completed' : ''}
      `}
    >
      {category !== 'trigger' && (
        <Handle
          type="target"
          position={Position.Left}
          style={{ background: handleColor, borderColor: handleColor, width: 7, height: 7 }}
        />
      )}

      <div className="flex items-center gap-2">
        <div className={`w-6 h-6 rounded-md flex items-center justify-center bg-background/40 ${categoryAccent[category]}`}>
          <Icon className="h-3.5 w-3.5" />
        </div>
        <div className="min-w-0 flex-1">
          <span className="text-[11px] font-semibold text-foreground block truncate leading-tight">{d.label}</span>
          <span className={`text-[9px] font-medium uppercase tracking-wider ${categoryAccent[category]} opacity-70`}>
            {category}
          </span>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        style={{ background: handleColor, borderColor: handleColor, width: 7, height: 7 }}
      />
    </div>
  );
}

export default memo(WorkflowNode);
