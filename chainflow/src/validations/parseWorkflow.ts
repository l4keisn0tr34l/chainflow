import { WorkflowSchema, type Workflow } from "../types/workflow";

export function parseWorkflow(input: unknown): Workflow {
  return WorkflowSchema.parse(input);
}