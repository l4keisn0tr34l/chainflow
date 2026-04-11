import { Router } from "express";
import { simulateTrigger } from "../../src/engine/simulateTrigger";
import { runWorkflow } from "../../src/engine/runner";
import type { Workflow } from "../../src/types/workflow";
import { parseWorkflow } from "../../src/validations/parseWorkflow";

const router = Router();

router.get("/test-run", async (_req, res) => {
  try {
    const workflow: Workflow = {
      id: "demo-workflow-1",
      name: "Telegram Demo Workflow",
      description: "A simple workflow that sends a Telegram message.",
      status: "active",
      trigger: {
        type: "manual",
      },
      actions: [
        {
          type: "telegram_notify",
          message: "Workflow engine test: Telegram action executed successfully.",
        },
      ],
      executionMode: "auto",
      createdAt: new Date().toISOString(),
    };

    const result = await simulateTrigger(workflow);

    res.json({
      success: true,
      result,
    });
  } catch (error) {
    console.error("Workflow test-run failed:", error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

router.post("/run", async (req, res) => {
  try {
    const { workflow } = req.body;

    if (!workflow) {
      return res.status(400).json({
        success: false,
        error: "workflow is required",
      });
    }

    const parsedWorkflow = parseWorkflow(workflow);
    const result = await runWorkflow(parsedWorkflow);

    res.json({
      success: true,
      result,
    });
  } catch (error) {
    console.error("Workflow run failed:", error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

export default router;