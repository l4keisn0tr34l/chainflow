import { randomUUID } from "crypto";
import type { Workflow } from "../../types/workflow";
import { parseWorkflow } from "../../validations/parseWorkflow";

export async function compilePromptToWorkflow(prompt: string): Promise<Workflow> {
  const normalizedPrompt = prompt.toLowerCase();

  let workflow: Workflow;

  if (
    normalizedPrompt.includes("wallet") &&
    normalizedPrompt.includes("eth") &&
    normalizedPrompt.includes("telegram")
  ) {
    workflow = {
      id: randomUUID(),
      name: "Incoming ETH Telegram Alert",
      description: prompt,
      status: "draft",
      trigger: {
        type: "wallet_incoming_eth",
        chain: "ethereum-sepolia",
        walletAddress: "0xYourDemoWalletAddress",
        minAmountEth: 0.1,
      },
      actions: [
        {
          type: "telegram_notify",
          message: "Incoming ETH detected in your wallet.",
        },
      ],
      executionMode: "auto",
      createdAt: new Date().toISOString(),
    };
  } else if (normalizedPrompt.includes("telegram")) {
    workflow = {
      id: randomUUID(),
      name: "Telegram Notification Workflow",
      description: prompt,
      status: "draft",
      trigger: {
        type: "manual",
      },
      actions: [
        {
          type: "telegram_notify",
          message: "Manual workflow triggered from compiler route.",
        },
      ],
      executionMode: "auto",
      createdAt: new Date().toISOString(),
    };
  } else {
    workflow = {
      id: randomUUID(),
      name: "Default Manual Workflow",
      description: prompt,
      status: "draft",
      trigger: {
        type: "manual",
      },
      actions: [
        {
          type: "telegram_notify",
          message: "Default fallback workflow executed.",
        },
      ],
      executionMode: "auto",
      createdAt: new Date().toISOString(),
    };
  }

  return parseWorkflow(workflow);
}