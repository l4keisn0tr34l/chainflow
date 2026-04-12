"use client";

import { useState, useEffect } from "react";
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
import {
  FolderOpen,
  Plus,
  Trash2,
  Clock,
  Zap,
  GitBranch,
  Play,
  Search,
  MoreVertical,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useWorkflowStore } from "@/lib/workflow-store";
import type { WorkflowNode, WorkflowEdge } from "@/lib/workflow-types";

interface SavedWorkflow {
  id: string;
  name: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  createdAt: string;
  updatedAt: string;
}

export function WorkflowsDialog() {
  const [open, setOpen] = useState(false);
  const [workflows, setWorkflows] = useState<SavedWorkflow[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [newWorkflowName, setNewWorkflowName] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const { nodes, edges, setWorkflow, clearWorkflow } = useWorkflowStore();

  // Load workflows from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("chainflow-workflows");
    if (saved) {
      try {
        setWorkflows(JSON.parse(saved));
      } catch {
        setWorkflows([]);
      }
    }
  }, [open]);

  const saveWorkflowsToStorage = (updatedWorkflows: SavedWorkflow[]) => {
    localStorage.setItem("chainflow-workflows", JSON.stringify(updatedWorkflows));
    setWorkflows(updatedWorkflows);
  };

  const handleCreateWorkflow = () => {
    if (!newWorkflowName.trim()) return;

    const newWorkflow: SavedWorkflow = {
      id: `workflow-${Date.now()}`,
      name: newWorkflowName.trim(),
      nodes: [],
      edges: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    saveWorkflowsToStorage([newWorkflow, ...workflows]);
    clearWorkflow();
    setNewWorkflowName("");
    setIsCreating(false);
    setOpen(false);
  };

  const handleLoadWorkflow = (workflow: SavedWorkflow) => {
    setWorkflow(workflow.nodes, workflow.edges);
    setOpen(false);
  };

  const handleSaveCurrentWorkflow = (workflowId: string) => {
    const updatedWorkflows = workflows.map((w) =>
      w.id === workflowId
        ? { ...w, nodes, edges, updatedAt: new Date().toISOString() }
        : w
    );
    saveWorkflowsToStorage(updatedWorkflows);
  };

  const handleDeleteWorkflow = (workflowId: string) => {
    const updatedWorkflows = workflows.filter((w) => w.id !== workflowId);
    saveWorkflowsToStorage(updatedWorkflows);
  };

  const handleDuplicateWorkflow = (workflow: SavedWorkflow) => {
    const duplicate: SavedWorkflow = {
      ...workflow,
      id: `workflow-${Date.now()}`,
      name: `${workflow.name} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveWorkflowsToStorage([duplicate, ...workflows]);
  };

  const filteredWorkflows = workflows.filter((w) =>
    w.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getWorkflowStats = (workflow: SavedWorkflow) => {
    const triggers = workflow.nodes.filter((n) => n.data.nodeType === "trigger").length;
    const conditions = workflow.nodes.filter((n) => n.data.nodeType === "condition").length;
    const actions = workflow.nodes.filter((n) => n.data.nodeType === "action").length;
    return { triggers, conditions, actions, total: workflow.nodes.length };
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <FolderOpen className="h-4 w-4" />
          Workflows
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <FolderOpen className="h-5 w-5 text-primary" />
            My Workflows
          </DialogTitle>
          <DialogDescription>
            Manage your saved workflows. Create, load, or delete workflows.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2 mt-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search workflows..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button
            onClick={() => setIsCreating(true)}
            className="gap-2"
            size="sm"
          >
            <Plus className="h-4 w-4" />
            New
          </Button>
        </div>

        {isCreating && (
          <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg border border-dashed">
            <Input
              placeholder="Enter workflow name..."
              value={newWorkflowName}
              onChange={(e) => setNewWorkflowName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreateWorkflow()}
              autoFocus
              className="flex-1"
            />
            <Button size="sm" onClick={handleCreateWorkflow}>
              Create
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setIsCreating(false);
                setNewWorkflowName("");
              }}
            >
              Cancel
            </Button>
          </div>
        )}

        <ScrollArea className="flex-1 -mx-6 px-6">
          {filteredWorkflows.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <FolderOpen className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-medium text-foreground mb-1">No workflows yet</h3>
              <p className="text-sm text-muted-foreground max-w-xs">
                {searchQuery
                  ? "No workflows match your search. Try a different term."
                  : "Create your first workflow to automate your financial processes."}
              </p>
              {!searchQuery && !isCreating && (
                <Button
                  variant="outline"
                  className="mt-4 gap-2"
                  onClick={() => setIsCreating(true)}
                >
                  <Plus className="h-4 w-4" />
                  Create Workflow
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-2 pb-4">
              {filteredWorkflows.map((workflow) => {
                const stats = getWorkflowStats(workflow);
                return (
                  <div
                    key={workflow.id}
                    className="group relative p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer"
                    onClick={() => handleLoadWorkflow(workflow)}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium text-foreground truncate">
                            {workflow.name}
                          </h4>
                          {stats.total > 0 && (
                            <Badge variant="secondary" className="shrink-0">
                              {stats.total} nodes
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDate(workflow.updatedAt)}
                          </span>
                          {stats.triggers > 0 && (
                            <span className="flex items-center gap-1">
                              <Zap className="h-3 w-3 text-amber-500" />
                              {stats.triggers} triggers
                            </span>
                          )}
                          {stats.conditions > 0 && (
                            <span className="flex items-center gap-1">
                              <GitBranch className="h-3 w-3 text-blue-500" />
                              {stats.conditions} conditions
                            </span>
                          )}
                          {stats.actions > 0 && (
                            <span className="flex items-center gap-1">
                              <Play className="h-3 w-3 text-emerald-500" />
                              {stats.actions} actions
                            </span>
                          )}
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation();
                              handleLoadWorkflow(workflow);
                            }}
                          >
                            <Play className="h-4 w-4 mr-2" />
                            Open
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSaveCurrentWorkflow(workflow.id);
                            }}
                          >
                            <FolderOpen className="h-4 w-4 mr-2" />
                            Save current here
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDuplicateWorkflow(workflow);
                            }}
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Duplicate
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteWorkflow(workflow.id);
                            }}
                            className="text-destructive focus:text-destructive"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>

        <div className="flex items-center justify-between pt-4 border-t text-sm text-muted-foreground">
          <span>{workflows.length} workflow{workflows.length !== 1 ? "s" : ""}</span>
          <span>Click a workflow to load it</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
