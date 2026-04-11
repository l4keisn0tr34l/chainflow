export type NodeCategory = 'trigger' | 'condition' | 'action';

export interface NodeTypeDefinition {
  id: string;
  label: string;
  category: NodeCategory;
  description: string;
  icon: string;
  defaultConfig: Record<string, unknown>;
}

export const NODE_TYPES: NodeTypeDefinition[] = [
  // Triggers
  {
    id: 'price-change',
    label: 'Price Change',
    category: 'trigger',
    description: 'Triggered when asset price changes',
    icon: 'TrendingUp',
    defaultConfig: { asset: 'ETH', threshold: 5, direction: 'drop' },
  },
  {
    id: 'time-based',
    label: 'Time Trigger',
    category: 'trigger',
    description: 'Triggered on a schedule',
    icon: 'Clock',
    defaultConfig: { interval: 'daily', time: '09:00' },
  },
  {
    id: 'balance-change',
    label: 'Balance Change',
    category: 'trigger',
    description: 'Triggered when balance changes',
    icon: 'Wallet',
    defaultConfig: { account: 'main', direction: 'increase' },
  },
  // Conditions
  {
    id: 'price-compare',
    label: 'Price Comparison',
    category: 'condition',
    description: 'Compare price against threshold',
    icon: 'GitBranch',
    defaultConfig: { operator: '>', value: 0, asset: 'BTC' },
  },
  {
    id: 'balance-threshold',
    label: 'Balance Threshold',
    category: 'condition',
    description: 'Check if balance meets threshold',
    icon: 'Scale',
    defaultConfig: { operator: '>', value: 1000, currency: 'USD' },
  },
  {
    id: 'market-condition',
    label: 'Market Condition',
    category: 'condition',
    description: 'Check market conditions',
    icon: 'BarChart3',
    defaultConfig: { condition: 'bullish', timeframe: '24h' },
  },
  // Actions
  {
    id: 'send-alert',
    label: 'Send Alert',
    category: 'action',
    description: 'Send a notification alert',
    icon: 'Bell',
    defaultConfig: { channel: 'email', message: '' },
  },
  {
    id: 'transfer-funds',
    label: 'Transfer Funds',
    category: 'action',
    description: 'Transfer funds between accounts',
    icon: 'ArrowRightLeft',
    defaultConfig: { from: 'main', to: 'savings', amount: 0 },
  },
  {
    id: 'execute-trade',
    label: 'Execute Trade',
    category: 'action',
    description: 'Execute a trade order',
    icon: 'Zap',
    defaultConfig: { action: 'buy', asset: 'BTC', amount: 0 },
  },
  {
    id: 'log-event',
    label: 'Log Event',
    category: 'action',
    description: 'Log an event for tracking',
    icon: 'FileText',
    defaultConfig: { label: '', severity: 'info' },
  },
];

export interface WorkflowData {
  id: string;
  name: string;
  nodes: unknown[];
  edges: unknown[];
}
