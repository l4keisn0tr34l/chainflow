import type { Action } from "../types/workflow";
import { sendTelegramMessage } from "../../server/lib/telegram";

export async function executeAction(action: Action) {
  switch (action.type) {
    case "telegram_notify": {
      await sendTelegramMessage(action.message);
      return {
        success: true,
        type: action.type,
        message: "Telegram notification sent.",
      };
    }

    case "require_approval": {
      return {
        success: true,
        type: action.type,
        message: "Approval step reached.",
      };
    }

    case "swap": {
      return {
        success: true,
        type: action.type,
        message: `Mock swap executed: ${action.percentage}% ${action.fromToken} -> ${action.toToken}`,
      };
    }

    default: {
      throw new Error("Unsupported action type");
    }
  }
}