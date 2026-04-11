import { Router } from "express";
import { sendTelegramMessage } from "../lib/telegram";

const router = Router();

router.get("/test", async (_req, res) => {
  try {
    await sendTelegramMessage("ChainFlow test message: Telegram bot is working.");
    res.json({ success: true, message: "Telegram message sent successfully." });
  } catch (error) {
    console.error("Telegram test failed:", error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

router.post("/send", async (req, res) => {
  try {
    const { message, chatId } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        error: "Message is required.",
      });
    }

    await sendTelegramMessage(message, chatId);

    res.json({
      success: true,
      message: "Telegram message sent successfully.",
    });
  } catch (error) {
    console.error("Telegram send failed:", error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

export default router;