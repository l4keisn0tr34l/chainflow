import type { Workflow } from "../../src/types/workflow";
import { compilePromptToWorkflow } from "../../src/services/compiler/compiler";
import { runWorkflow } from "../../src/engine/runner";
import { sendTelegramMessage } from "../lib/telegram";

function formatLogs(logs: string[]) {
  return logs.map((log) => `• ${log}`).join("\n");
}

function buildDemoWorkflow(): Workflow {
  return {
    id: `telegram-demo-${Date.now()}`,
    name: "Telegram Demo Workflow",
    description: "Demo workflow triggered from Telegram.",
    status: "active",
    trigger: {
      type: "manual",
    },
    actions: [
      {
        type: "telegram_notify",
        message: "Demo workflow executed from Telegram successfully.",
      },
    ],
    executionMode: "auto",
    createdAt: new Date().toISOString(),
  };
}

export async function handleTelegramCommand(
  text: string,
  chatId: string
): Promise<void> {
  const trimmed = text.trim();

  if (!trimmed) {
    await sendTelegramMessage("Empty message received.", chatId);
    return;
  }

  if (trimmed === "/start" || trimmed === "/help") {
    await sendTelegramMessage(
      [
        "ChainFlow Telegram Connector is live.",
        "",
        "Commands:",
        "/ping",
        "/run-demo",
        "/compile <text>",
        "/run-text <text>",
        "",
        "Examples:",
        "/compile Notify me when my wallet receives more than 0.1 ETH",
        "/run-text Send me a Telegram alert",
      ].join("\n"),
      chatId
    );
    return;
  }

  if (trimmed === "/ping") {
    await sendTelegramMessage("Backend is alive.", chatId);
    return;
  }

  if (trimmed === "/run-demo") {
    await sendTelegramMessage("Running demo workflow...", chatId);

    const workflow = buildDemoWorkflow();
    const result = await runWorkflow(workflow);

    await sendTelegramMessage(
      [
        `Demo workflow finished.`,
        `Success: ${result.success ? "yes" : "no"}`,
        "",
        formatLogs(result.logs),
      ].join("\n"),
      chatId
    );
    return;
  }

  if (trimmed.startsWith("/compile ")) {
    const prompt = trimmed.replace("/compile ", "").trim();

    if (!prompt) {
      await sendTelegramMessage("Usage: /compile <text>", chatId);
      return;
    }

    const workflow = await compilePromptToWorkflow(prompt);

    await sendTelegramMessage(
      [
        `Compiled workflow successfully.`,
        `Name: ${workflow.name}`,
        `Trigger: ${workflow.trigger.type}`,
        `Actions: ${workflow.actions.map((a) => a.type).join(", ")}`,
      ].join("\n"),
      chatId
    );
    return;
  }

  if (trimmed.startsWith("/run-text ")) {
    const prompt = trimmed.replace("/run-text ", "").trim();

    if (!prompt) {
      await sendTelegramMessage("Usage: /run-text <text>", chatId);
      return;
    }

    await sendTelegramMessage("Compiling and running workflow...", chatId);

    const workflow = await compilePromptToWorkflow(prompt);
    const result = await runWorkflow(workflow);

    await sendTelegramMessage(
      [
        `Workflow: ${workflow.name}`,
        `Success: ${result.success ? "yes" : "no"}`,
        "",
        formatLogs(result.logs),
      ].join("\n"),
      chatId
    );
    return;
  }

  await sendTelegramMessage(
    [
      "Unknown command.",
      "Try /help",
      "",
      "Or use:",
      "/ping",
      "/run-demo",
      "/compile <text>",
      "/run-text <text>",
    ].join("\n"),
    chatId
  );
}