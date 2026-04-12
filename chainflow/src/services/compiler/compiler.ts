import { randomUUID } from "crypto";
import type { Workflow, Action } from "../../types/workflow";
import { parseWorkflow } from "../../validations/parseWorkflow";

function normalizePrompt(prompt: string) {
  return prompt.toLowerCase().trim();
}

function extractEthThreshold(prompt: string): number | null {
  const match = prompt.match(/(\d+(\.\d+)?)\s*eth/);
  if (!match) return null;

  const value = Number(match[1]);
  return Number.isFinite(value) ? value : null;
}

function includesAny(text: string, keywords: string[]) {
  return keywords.some((keyword) => text.includes(keyword));
}

function detectWalletIncomingTrigger(prompt: string) {
  const mentionsWallet = includesAny(prompt, ["wallet"]);
  const mentionsReceive = includesAny(prompt, [
    "receive",
    "receives",
    "received",
    "gets",
    "get",
    "incoming",
  ]);
  const mentionsEth = includesAny(prompt, ["eth"]);

  if (mentionsWallet && mentionsReceive && mentionsEth) {
    return {
      type: "wallet_incoming_eth" as const,
      chain: "ethereum-sepolia",
      walletAddress: "0xYourDemoWalletAddress",
      minAmountEth: extractEthThreshold(prompt) ?? 0.1,
    };
  }

  return {
    type: "manual" as const,
  };
}

function detectTelegramAction(prompt: string): Action | null {
  const wantsTelegram = includesAny(prompt, [
    "telegram",
    "notify me",
    "alert me",
    "send me a message",
    "send me an alert",
  ]);

  if (!wantsTelegram) return null;

  let message = "Workflow notification triggered.";

  if (includesAny(prompt, ["wallet", "eth", "receive", "receives", "incoming"])) {
    const threshold = extractEthThreshold(prompt);
    message = threshold
      ? `Incoming ETH detected in your wallet above ${threshold} ETH.`
      : "Incoming ETH detected in your wallet.";
  }

  return {
    type: "telegram_notify",
    message,
  };
}

function detectSwapAction(prompt: string): Action | null {
  const wantsSwap = includesAny(prompt, ["swap", "convert"]);
  if (!wantsSwap) return null;

  const mentionsUsdc = includesAny(prompt, ["usdc"]);
  const mentionsEth = includesAny(prompt, ["eth"]);

  const percentMatch =
    prompt.match(/(\d+)\s*%/) ||
    prompt.match(/(\d+)\s*percent/) ||
    prompt.match(/half/);

  let percentage = 50;

  if (percentMatch) {
    if (percentMatch[0].includes("half")) {
      percentage = 50;
    } else {
      const parsed = Number(percentMatch[1]);
      if (Number.isFinite(parsed)) percentage = parsed;
    }
  }

  if (mentionsEth && mentionsUsdc) {
    return {
      type: "swap",
      fromToken: "ETH",
      toToken: "USDC",
      percentage,
    };
  }

  return {
    type: "swap",
    fromToken: "ETH",
    toToken: "USDC",
    percentage,
  };
}

function buildWorkflowName(prompt: string, hasSwap: boolean, hasTelegram: boolean, isWalletTrigger: boolean) {
  if (isWalletTrigger && hasSwap && hasTelegram) {
    return "Incoming ETH Auto Swap + Telegram Alert";
  }

  if (isWalletTrigger && hasTelegram) {
    return "Incoming ETH Telegram Alert";
  }

  if (hasSwap && hasTelegram) {
    return "Swap + Telegram Workflow";
  }

  if (hasSwap) {
    return "Token Swap Workflow";
  }

  if (hasTelegram) {
    return "Telegram Notification Workflow";
  }

  return "Default Manual Workflow";
}

export async function compilePromptToWorkflow(prompt: string): Promise<Workflow> {
  const normalizedPrompt = normalizePrompt(prompt);

  const trigger = detectWalletIncomingTrigger(normalizedPrompt);

  const actions: Action[] = [];

  const swapAction = detectSwapAction(normalizedPrompt);
  if (swapAction) actions.push(swapAction);

  const telegramAction = detectTelegramAction(normalizedPrompt);
  if (telegramAction) actions.push(telegramAction);

  if (actions.length === 0) {
    actions.push({
      type: "telegram_notify",
      message: "Default fallback workflow executed.",
    });
  }

  const workflow: Workflow = {
    id: randomUUID(),
    name: buildWorkflowName(
      normalizedPrompt,
      !!swapAction,
      !!telegramAction,
      trigger.type === "wallet_incoming_eth"
    ),
    description: prompt,
    status: "draft",
    trigger,
    actions,
    executionMode: "auto",
    createdAt: new Date().toISOString(),
  };

  return parseWorkflow(workflow);
}