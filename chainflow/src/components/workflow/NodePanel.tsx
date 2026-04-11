import { NODE_TYPES, type NodeCategory } from '@/types/workflow';
import {
  TrendingUp, Clock, Wallet, GitBranch, Scale, BarChart3,
  Bell, ArrowRightLeft, Zap, FileText,
} from 'lucide-react';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  TrendingUp, Clock, Wallet, GitBranch, Scale, BarChart3,
  Bell, ArrowRightLeft, Zap, FileText,
};

const categoryLabel: Record<NodeCategory, string> = {
  trigger: 'Triggers',
  condition: 'Conditions',
  action: 'Actions',
};

const categoryDot: Record<NodeCategory, string> = {
  trigger: 'bg-node-trigger',
  condition: 'bg-node-condition',
  action: 'bg-node-action',
};

const categoryHover: Record<NodeCategory, string> = {
  trigger: 'hover:bg-node-trigger/5 hover:border-node-trigger/30',
  condition: 'hover:bg-node-condition/5 hover:border-node-condition/30',
  action: 'hover:bg-node-action/5 hover:border-node-action/30',
};

interface NodePanelProps {
  onAddNode: (typeId: string) => void;
}

export default function NodePanel({ onAddNode }: NodePanelProps) {
  const groups = (['trigger', 'condition', 'action'] as NodeCategory[]).map((cat) => ({
    category: cat,
    nodes: NODE_TYPES.filter((n) => n.category === cat),
  }));

  return (
    <div className="w-56 bg-sidebar border-r border-sidebar-border flex flex-col overflow-hidden">
      <div className="px-4 pt-4 pb-3">
        <h2 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">Nodes</h2>
      </div>

      <div className="flex-1 overflow-y-auto px-2.5 pb-3 space-y-5">
        {groups.map(({ category, nodes }) => (
          <div key={category}>
            <div className="flex items-center gap-1.5 mb-1.5 px-1.5">
              <span className={`w-1.5 h-1.5 rounded-full ${categoryDot[category]}`} />
              <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                {categoryLabel[category]}
              </span>
            </div>
            <div className="space-y-0.5">
              {nodes.map((node) => {
                const Icon = iconMap[node.icon] || TrendingUp;
                return (
                  <button
                    key={node.id}
                    onClick={() => onAddNode(node.id)}
                    className={`w-full text-left px-2.5 py-2 rounded-lg border border-transparent transition-all duration-150 cursor-pointer group ${categoryHover[category]}`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
                      <span className="text-[11px] font-medium text-foreground/80 group-hover:text-foreground transition-colors">{node.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
