import { z } from "zod";

export const TriggerSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("manual"),
  }),
  z.object({
    type: z.literal("wallet_incoming_eth"),
    chain: z.string(),
    walletAddress: z.string(),
    minAmountEth: z.number(),
  }),
]);

export const ActionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("telegram_notify"),
    message: z.string(),
  }),
  z.object({
    type: z.literal("require_approval"),
  }),
  z.object({
    type: z.literal("swap"),
    fromToken: z.string(),
    toToken: z.string(),
    percentage: z.number().min(1).max(100),
  }),
]);

export const WorkflowSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  status: z.enum(["draft", "active", "paused"]),
  trigger: TriggerSchema,
  actions: z.array(ActionSchema),
  executionMode: z.enum(["manual_approval", "auto"]),
  createdAt: z.string(),
});

export type Trigger = z.infer<typeof TriggerSchema>;
export type Action = z.infer<typeof ActionSchema>;
export type Workflow = z.infer<typeof WorkflowSchema>;