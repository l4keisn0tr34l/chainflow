import type { Workflow } from "../types/workflow";
import { runWorkflow } from "./runner";

export async function simulateTrigger(workflow: Workflow) {
  return runWorkflow(workflow);
}