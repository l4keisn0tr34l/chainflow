import TelegramBot from "node-telegram-bot-api";

const token = process.env.TELEGRAM_BOT_TOKEN;
const defaultChatId = process.env.TELEGRAM_CHAT_ID;

if (!token) {
  throw new Error("Missing TELEGRAM_BOT_TOKEN in environment variables.");
}

const bot = new TelegramBot(token, { polling: false });

export async function sendTelegramMessage(message: string, chatId?: string) {
  const targetChatId = chatId ?? defaultChatId;

  if (!targetChatId) {
    throw new Error("Missing TELEGRAM_CHAT_ID in environment variables.");
  }

  return bot.sendMessage(targetChatId, message);
}