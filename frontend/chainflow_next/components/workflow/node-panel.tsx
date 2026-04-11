"use client";

import { useState, useMemo } from "react";
import { Zap, GitBranch, Play, Search, ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import {
  triggerTemplates,
  conditionTemplates,
  actionTemplates,
  type NodeTemplate,
} from "@/lib/workflow-types";

interface NodePanelProps {
  onDragStart: (event: React.DragEvent, template: NodeTemplate) => void;
}

const nodeCategories = [
  {
    title: "Triggers",
    icon: Zap,
    templates: triggerTemplates,
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/20",
    borderColor: "border-emerald-500/30",
    hoverColor: "hover:border-emerald-500/60",
  },
  {
    title: "Conditions",
    icon: GitBranch,
    templates: conditionTemplates,
    color: "text-amber-400",
    bgColor: "bg-amber-500/20",
    borderColor: "border-amber-500/30",
    hoverColor: "hover:border-amber-500/60",
  },
  {
    title: "Actions",
    icon: Play,
    templates: actionTemplates,
    color: "text-blue-400",
    bgColor: "bg-blue-500/20",
    borderColor: "border-blue-500/30",
    hoverColor: "hover:border-blue-500/60",
  },
];

export function NodePanel({ onDragStart }: NodePanelProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [collapsedCategories, setCollapsedCategories] = useState<Set<string>>(new Set());

  const toggleCategory = (title: string) => {
    setCollapsedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(title)) {
        next.delete(title);
      } else {
        next.add(title);
      }
      return next;
    });
  };

  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) {
      return nodeCategories;
    }

    const query = searchQuery.toLowerCase();
    return nodeCategories
      .map((category) => ({
        ...category,
        templates: category.templates.filter(
          (template) =>
            template.label.toLowerCase().includes(query) ||
            template.description.toLowerCase().includes(query) ||
            template.tags?.some((tag) => tag.toLowerCase().includes(query))
        ),
      }))
      .filter((category) => category.templates.length > 0);
  }, [searchQuery]);

  const totalResults = filteredCategories.reduce(
    (acc, cat) => acc + cat.templates.length,
    0
  );

  return (
    <div className="w-64 border-r border-border bg-card flex flex-col h-full">
      <div className="p-4 border-b border-border">
        <h2 className="text-sm font-semibold text-foreground mb-2">Add Nodes</h2>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search nodes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 h-8 text-sm bg-secondary/50"
          />
        </div>
        {searchQuery && (
          <p className="text-xs text-muted-foreground mt-2">
            {totalResults} node{totalResults !== 1 ? "s" : ""} found
          </p>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <p className="text-xs text-muted-foreground mb-4">
          Drag nodes to the canvas to build your workflow
        </p>

        <div className="space-y-4">
          {filteredCategories.map((category) => {
            const isCollapsed = collapsedCategories.has(category.title) && !searchQuery;
            
            return (
              <div key={category.title}>
                <button
                  onClick={() => toggleCategory(category.title)}
                  className="flex items-center gap-2 mb-3 w-full text-left group"
                >
                  {!searchQuery && (
                    isCollapsed ? (
                      <ChevronRight className="h-3 w-3 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-3 w-3 text-muted-foreground" />
                    )
                  )}
                  <category.icon className={cn("h-4 w-4", category.color)} />
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider group-hover:text-foreground transition-colors">
                    {category.title}
                  </span>
                  <span className="text-xs text-muted-foreground ml-auto">
                    {category.templates.length}
                  </span>
                </button>

                {(!isCollapsed || searchQuery) && (
                  <div className="space-y-2">
                    {category.templates.map((template) => (
                      <div
                        key={template.id}
                        draggable
                        onDragStart={(e) => onDragStart(e, template)}
                        className={cn(
                          "p-3 rounded-lg border cursor-grab active:cursor-grabbing transition-all duration-200",
                          category.bgColor,
                          category.borderColor,
                          category.hoverColor,
                          "hover:shadow-md"
                        )}
                      >
                        <h3 className="text-sm font-medium text-foreground">
                          {template.label}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-1">
                          {template.description}
                        </p>
                        {template.tags && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {template.tags.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                className="text-[10px] px-1.5 py-0.5 rounded bg-background/50 text-muted-foreground"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {filteredCategories.length === 0 && (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground">No nodes found</p>
              <p className="text-xs text-muted-foreground mt-1">
                Try a different search term
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
