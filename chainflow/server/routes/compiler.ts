import { Router } from "express";
import { compilePromptToWorkflow } from "../../src/services/compiler/compiler";

const router = Router();

router.post("/compile", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({
        success: false,
        error: "A valid prompt string is required.",
      });
    }

    const workflow = await compilePromptToWorkflow(prompt);

    res.json({
      success: true,
      workflow,
    });
  } catch (error) {
    console.error("Compiler route failed:", error);

    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

export default router;