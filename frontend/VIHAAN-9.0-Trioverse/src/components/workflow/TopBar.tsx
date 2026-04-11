import { Play, Save, Loader2, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TopBarProps {
  workflowName: string;
  onNameChange: (name: string) => void;
  onSave: () => void;
  onRun: () => void;
  isRunning: boolean;
}

export default function TopBar({ workflowName, onNameChange, onSave, onRun, isRunning }: TopBarProps) {
  return (
    <div className="h-11 bg-topbar border-b border-topbar-border flex items-center justify-between px-4 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center border border-primary/20">
            <span className="text-primary text-xs">⛓</span>
          </div>
          <span className="text-xs font-semibold text-foreground tracking-tight">ChainFlow</span>
        </div>

        <div className="w-px h-4 bg-border" />

        <input
          value={workflowName}
          onChange={(e) => onNameChange(e.target.value)}
          className="bg-transparent text-xs text-muted-foreground font-medium border-none outline-none focus:text-foreground transition-colors w-44"
          placeholder="Workflow name..."
        />
      </div>

      <div className="flex items-center gap-1.5">
        <Button
          variant="ghost"
          size="sm"
          onClick={onSave}
          className="text-[11px] h-7 px-2.5 gap-1.5 text-muted-foreground hover:text-foreground"
        >
          <Save className="h-3 w-3" />
          Save
        </Button>
        <Button
          size="sm"
          onClick={onRun}
          disabled={isRunning}
          className="text-[11px] h-7 px-3 gap-1.5 bg-success/90 hover:bg-success text-primary-foreground rounded-md"
        >
          {isRunning ? <Loader2 className="h-3 w-3 animate-spin" /> : <Play className="h-3 w-3" />}
          {isRunning ? 'Running…' : 'Run'}
        </Button>
      </div>
    </div>
  );
}
