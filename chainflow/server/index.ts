import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ success: true, message: "ChainFlow backend is running." });
});

async function startServer() {
  const { default: telegramRoutes } = await import("./routes/telegram");
  const { default: workflowRoutes } = await import("./routes/workflow");
  const { default: compilerRoutes } = await import("./routes/compiler");

  app.use("/api/telegram", telegramRoutes);
  app.use("/api/workflow", workflowRoutes);
  app.use("/api/compiler", compilerRoutes);

  app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});