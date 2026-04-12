"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Library,
  Search,
  Zap,
  GitBranch,
  Play,
  Plus,
  GripVertical,
} from "lucide-react";
import { useWorkflowStore } from "@/lib/workflow-store";
import {
  triggerTemplates,
  conditionTemplates,
  actionTemplates,
  type NodeTemplate,
  type NodeType,
} from "@/lib/workflow-types";

const nodeTypeConfig: Record<
  NodeType,
  { icon: typeof Zap; color: string; bgColor: string; borderColor: string }
> = {
  trigger: {
    icon: Zap,
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30",
  },
  condition: {
    icon: GitBranch,
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/30",
  },
  action: {
    icon: Play,
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/10",
    borderColor: "border-emerald-500/30",
  },
};

interface NodeCardProps {
  template: NodeTemplate;
  onAdd: () => void;
}

function NodeCard({ template, onAdd }: NodeCardProps) {
  const config = nodeTypeConfig[template.nodeType];
  const Icon = config.icon;

  return (
    <div
      className={`group relative p-4 rounded-lg border ${config.borderColor} bg-zinc-800/50 hover:bg-zinc-700/50 hover:border-zinc-600 transition-all cursor-pointer`}
      onClick={onAdd}
    >
      <div className="flex items-start gap-3">
        <div
          className={`shrink-0 h-10 w-10 rounded-lg flex items-center justify-center ${config.bgColor} border ${config.borderColor}`}
        >
          <Icon className={`h-5 w-5 ${config.color}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-medium text-zinc-100 text-sm">
              {template.label}
            </h4>
          </div>
          <p className="text-xs text-zinc-400 line-clamp-2 mb-2">
            {template.description}
          </p>
          {template.tags && template.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {template.tags.slice(0, 3).map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="text-[10px] px-1.5 py-0 h-4 bg-zinc-700 text-zinc-300 border-zinc-600"
                >
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>
        <div className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
          <Button
            size="sm"
            variant="secondary"
            className="h-8 w-8 p-0 bg-zinc-700 hover:bg-zinc-600 text-zinc-100 border-zinc-600"
            onClick={(e) => {
              e.stopPropagation();
              onAdd();
            }}
          >
            <Plus className="h-4 w-4" />
          </Button>
          <div className="h-8 w-6 flex items-center justify-center text-zinc-500 cursor-grab">
            <GripVertical className="h-4 w-4" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function NodeLibraryDialog() {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | NodeType>("all");

  const { addNode, nodes } = useWorkflowStore();

  const handleAddNode = (template: NodeTemplate) => {
    // Calculate position for new node
    const existingNodes = nodes.length;
    const baseX = 100 + (existingNodes % 3) * 300;
    const baseY = 100 + Math.floor(existingNodes / 3) * 150;

    const newNode = {
      id: `${template.nodeType}-${Date.now()}`,
      type: "workflowNode",
      position: { x: baseX, y: baseY },
      data: {
        label: template.label,
        nodeType: template.nodeType,
        config: { ...template.defaultConfig },
        description: template.description,
      },
    };

    addNode(newNode);
    setOpen(false);
  };

  const allTemplates = [
    ...triggerTemplates,
    ...conditionTemplates,
    ...actionTemplates,
  ];

  const filterTemplates = (templates: NodeTemplate[]) => {
    if (!searchQuery) return templates;
    const query = searchQuery.toLowerCase();
    return templates.filter(
      (t) =>
        t.label.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query) ||
        t.tags?.some((tag) => tag.toLowerCase().includes(query))
    );
  };

  const getFilteredTemplates = () => {
    switch (activeTab) {
      case "trigger":
        return filterTemplates(triggerTemplates);
      case "condition":
        return filterTemplates(conditionTemplates);
      case "action":
        return filterTemplates(actionTemplates);
      default:
        return filterTemplates(allTemplates);
    }
  };

  const filteredTemplates = getFilteredTemplates();

  const getCounts = () => ({
    all: filterTemplates(allTemplates).length,
    trigger: filterTemplates(triggerTemplates).length,
    condition: filterTemplates(conditionTemplates).length,
    action: filterTemplates(actionTemplates).length,
  });

  const counts = getCounts();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Library className="h-4 w-4" />
          Node Library
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-3xl max-h-[85vh] flex flex-col bg-zinc-900 border-zinc-700 text-zinc-100">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl text-zinc-100">
            <div className="h-8 w-8 rounded-lg bg-teal-500/20 flex items-center justify-center">
              <Library className="h-4 w-4 text-teal-400" />
            </div>
            Node Library
          </DialogTitle>
          <DialogDescription className="text-zinc-400">
            Browse and add nodes to your workflow. Click a node to add it to the
            canvas.
          </DialogDescription>
        </DialogHeader>

        <div className="relative mt-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <Input
            placeholder="Search nodes by name, description, or tag..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-zinc-800 border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus-visible:ring-teal-500/50 focus-visible:border-teal-500/50"
          />
        </div>

        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as "all" | NodeType)}
          className="flex-1 flex flex-col min-h-0"
        >
          <TabsList className="grid w-full grid-cols-4 bg-zinc-800 border border-zinc-700">
            <TabsTrigger 
              value="all" 
              className="gap-1.5 data-[state=active]:bg-zinc-700 data-[state=active]:text-zinc-100 text-zinc-400"
            >
              All
              <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs bg-zinc-700 text-zinc-300">
                {counts.all}
              </Badge>
            </TabsTrigger>
            <TabsTrigger 
              value="trigger" 
              className="gap-1.5 data-[state=active]:bg-zinc-700 data-[state=active]:text-zinc-100 text-zinc-400"
            >
              <Zap className="h-3.5 w-3.5 text-amber-400" />
              Triggers
              <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs bg-zinc-700 text-zinc-300">
                {counts.trigger}
              </Badge>
            </TabsTrigger>
            <TabsTrigger 
              value="condition" 
              className="gap-1.5 data-[state=active]:bg-zinc-700 data-[state=active]:text-zinc-100 text-zinc-400"
            >
              <GitBranch className="h-3.5 w-3.5 text-blue-400" />
              Conditions
              <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs bg-zinc-700 text-zinc-300">
                {counts.condition}
              </Badge>
            </TabsTrigger>
            <TabsTrigger 
              value="action" 
              className="gap-1.5 data-[state=active]:bg-zinc-700 data-[state=active]:text-zinc-100 text-zinc-400"
            >
              <Play className="h-3.5 w-3.5 text-emerald-400" />
              Actions
              <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs bg-zinc-700 text-zinc-300">
                {counts.action}
              </Badge>
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="flex-1 mt-4 min-h-0">
            <ScrollArea className="h-[400px] -mx-6 px-6">
              {filteredTemplates.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="h-16 w-16 rounded-full bg-zinc-800 flex items-center justify-center mb-4">
                    <Search className="h-8 w-8 text-zinc-600" />
                  </div>
                  <h3 className="font-medium text-zinc-200 mb-1">
                    No nodes found
                  </h3>
                  <p className="text-sm text-zinc-500 max-w-xs">
                    {searchQuery
                      ? "Try a different search term or browse all categories."
                      : "No nodes available in this category."}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-4">
                  {filteredTemplates.map((template) => (
                    <NodeCard
                      key={template.id}
                      template={template}
                      onAdd={() => handleAddNode(template)}
                    />
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        </Tabs>

        <div className="flex items-center justify-between pt-4 border-t border-zinc-700 text-sm text-zinc-500">
          <span>
            {allTemplates.length} total nodes available
          </span>
          <span className="flex items-center gap-2">
            <GripVertical className="h-4 w-4" />
            Drag or click to add
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
