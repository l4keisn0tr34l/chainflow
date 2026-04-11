import { X, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Node } from '@xyflow/react';

interface ConfigPanelProps {
  node: Node | null;
  onClose: () => void;
  onUpdate: (nodeId: string, config: Record<string, unknown>) => void;
  onDelete: (nodeId: string) => void;
}

const selectOptions: Record<string, { label: string; value: string }[]> = {
  operator: [
    { value: '>', label: 'Greater than' },
    { value: '<', label: 'Less than' },
    { value: '=', label: 'Equal to' },
    { value: '>=', label: 'Greater or equal' },
    { value: '<=', label: 'Less or equal' },
  ],
  direction: [
    { value: 'drop', label: 'Drop' },
    { value: 'rise', label: 'Rise' },
    { value: 'increase', label: 'Increase' },
    { value: 'decrease', label: 'Decrease' },
  ],
  interval: [
    { value: 'hourly', label: 'Hourly' },
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
  ],
  asset: [
    { value: 'BTC', label: 'Bitcoin (BTC)' },
    { value: 'ETH', label: 'Ethereum (ETH)' },
    { value: 'SOL', label: 'Solana (SOL)' },
    { value: 'USDC', label: 'USD Coin (USDC)' },
  ],
  channel: [
    { value: 'email', label: 'Email' },
    { value: 'sms', label: 'SMS' },
    { value: 'push', label: 'Push Notification' },
    { value: 'webhook', label: 'Webhook' },
  ],
  severity: [
    { value: 'info', label: 'Info' },
    { value: 'warning', label: 'Warning' },
    { value: 'critical', label: 'Critical' },
  ],
  action: [
    { value: 'buy', label: 'Buy' },
    { value: 'sell', label: 'Sell' },
  ],
  condition: [
    { value: 'bullish', label: 'Bullish' },
    { value: 'bearish', label: 'Bearish' },
    { value: 'neutral', label: 'Neutral' },
  ],
  timeframe: [
    { value: '1h', label: '1 Hour' },
    { value: '24h', label: '24 Hours' },
    { value: '7d', label: '7 Days' },
    { value: '30d', label: '30 Days' },
  ],
};

export default function ConfigPanel({ node, onClose, onUpdate, onDelete }: ConfigPanelProps) {
  if (!node) return null;

  const data = node.data as Record<string, unknown>;
  const config = (data.config as Record<string, unknown>) || {};
  const category = data.category as string;

  const updateField = (key: string, value: unknown) => {
    onUpdate(node.id, { ...config, [key]: value });
  };

  return (
    <div className="w-64 bg-sidebar border-l border-sidebar-border flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b border-border flex items-center justify-between">
        <div className="min-w-0">
          <h2 className="text-[11px] font-semibold text-foreground truncate">{data.label as string}</h2>
          <span className="text-[9px] uppercase tracking-widest text-muted-foreground">{category}</span>
        </div>
        <button onClick={onClose} className="p-1 rounded-md hover:bg-accent transition-colors">
          <X className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {Object.entries(config).map(([key, value]) => {
          const options = selectOptions[key];
          return (
            <div key={key}>
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                {key.replace(/([A-Z])/g, ' $1')}
              </Label>
              {options ? (
                <Select value={String(value)} onValueChange={(v) => updateField(key, v)}>
                  <SelectTrigger className="mt-1 h-7 text-[11px] bg-muted/50 border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {options.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : typeof value === 'number' ? (
                <Input
                  type="number"
                  value={value}
                  onChange={(e) => updateField(key, Number(e.target.value))}
                  className="mt-1 h-7 text-[11px] bg-muted/50 border-border"
                />
              ) : (
                <Input
                  value={String(value)}
                  onChange={(e) => updateField(key, e.target.value)}
                  className="mt-1 h-7 text-[11px] bg-muted/50 border-border"
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="px-4 py-3 border-t border-border">
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-[11px] h-7 text-destructive hover:text-destructive hover:bg-destructive/10 gap-1.5"
          onClick={() => { onDelete(node.id); onClose(); }}
        >
          <Trash2 className="h-3 w-3" />
          Delete
        </Button>
      </div>
    </div>
  );
}
