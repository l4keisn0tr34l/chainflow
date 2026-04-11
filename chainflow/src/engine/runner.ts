import type { Workflow } from "../types/workflow";
import { executeAction } from "./actions";

export type WorkflowRunResult = {
  workflowId: string;
  success: boolean;
  logs: string[];
};

export async function runWorkflow(
  workflow: Workflow
): Promise<WorkflowRunResult> {
  const logs: string[] = [];

  logs.push(`Starting workflow: ${workflow.name}`);

  try {
    for (const action of workflow.actions) {
      logs.push(`Executing action: ${action.type}`);
      const result = await executeAction(action);
      logs.push(result.message);
    }

    logs.push("Workflow completed successfully.");

    return {
      workflowId: workflow.id,
      success: true,
      logs,
    };
  } catch (error) {
    logs.push(
      error instanceof Error
        ? `Workflow failed: ${error.message}`
        : "Workflow failed: Unknown error"
    );

    return {
      workflowId: workflow.id,
      success: false,
      logs,
    };
  }
}