import { getPollingTelegramBot } from "../lib/telegram";
import { handleTelegramCommand } from "../services/telegram-command-handler";

let started = false;

export function startTelegramBot() {
  if (started) {
    console.log("Telegram connector already running.");
    return;
  }

  const pollingBot = getPollingTelegramBot();
  started = true;

  pollingBot.on("message", async (msg) => {
    try {
      if (!msg.text) return;
      if (!msg.chat?.id) return;
      if (msg.from?.is_bot) return;

      const chatId = String(msg.chat.id);
      const text = msg.text;

      console.log(`Telegram message received from ${chatId}: ${text}`);

      await handleTelegramCommand(text, chatId);
    } catch (error) {
      console.error("Telegram command handling failed:", error);

      try {
        if (msg.chat?.id) {
          await pollingBot.sendMessage(
            String(msg.chat.id),
            "Something went wrong while processing your command."
          );
        }
      } catch (nestedError) {
        console.error("Failed to send Telegram error message:", nestedError);
      }
    }
  });

  pollingBot.on("polling_error", (error) => {
    console.error("Telegram polling error:", error.message);
  });

  console.log("Telegram connector started in polling mode.");
}