import TelegramBot from "node-telegram-bot-api";

let botInstance: TelegramBot | null = null;
let pollingBotInstance: TelegramBot | null = null;

function getToken() {
  const token = process.env.TELEGRAM_BOT_TOKEN;

  if (!token) {
    throw new Error("Missing TELEGRAM_BOT_TOKEN in environment variables.");
  }

  return token;
}

function getDefaultChatId() {
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!chatId) {
    throw new Error("Missing TELEGRAM_CHAT_ID in environment variables.");
  }

  return chatId;
}

export function getTelegramBot() {
  if (!botInstance) {
    botInstance = new TelegramBot(getToken(), { polling: false });
  }

  return botInstance;
}

export function getPollingTelegramBot() {
  if (!pollingBotInstance) {
    pollingBotInstance = new TelegramBot(getToken(), { polling: true });
  }

  return pollingBotInstance;
}

export async function sendTelegramMessage(message: string, chatId?: string) {
  const targetChatId = chatId ?? getDefaultChatId();
  const bot = getTelegramBot();

  return bot.sendMessage(targetChatId, message);
}