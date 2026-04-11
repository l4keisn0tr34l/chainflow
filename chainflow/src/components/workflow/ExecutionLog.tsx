import { X, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export interface LogEntry {
  id: string;
  nodeId: string;
  nodeLabel: string;
  status: 'running' | 'success' | 'error';
  message: string;
  timestamp: Date;
}

interface ExecutionLogProps {
  logs: LogEntry[];
  visible: boolean;
  onClose: () => void;
}

export default function ExecutionLog({ logs, visible, onClose }: ExecutionLogProps) {
  if (!visible) return null;

  return (
    <div className="absolute bottom-0 left-0 right-0 h-44 bg-card/95 backdrop-blur-md border-t border-border z-10 flex flex-col">
      <div className="flex items-center justify-between px-4 py-2 border-b border-border">
        <h3 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Execution Log</h3>
        <button onClick={onClose} className="p-1 rounded-md hover:bg-accent transition-colors">
          <X className="h-3 w-3 text-muted-foreground" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-0.5 font-mono text-[10px]">
        {logs.length === 0 && (
          <p className="text-muted-foreground text-center py-6 text-[11px]">Run a workflow to see output.</p>
        )}
        {logs.map((log) => (
          <div key={log.id} className="flex items-center gap-2 px-2 py-1 rounded-md hover:bg-muted/30 transition-colors">
            {log.status === 'success' ? (
              <CheckCircle2 className="h-3 w-3 text-success shrink-0" />
            ) : log.status === 'error' ? (
              <AlertCircle className="h-3 w-3 text-destructive shrink-0" />
            ) : (
              <Loader2 className="h-3 w-3 text-primary shrink-0 animate-spin" />
            )}
            <span className="text-muted-foreground tabular-nums">{log.timestamp.toLocaleTimeString()}</span>
            <span className="text-foreground/80 font-medium">{log.nodeLabel}</span>
            <span className="text-muted-foreground">→ {log.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
