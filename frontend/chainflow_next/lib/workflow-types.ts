import type { Node, Edge } from "@xyflow/react";

export type NodeType = "trigger" | "condition" | "action";

export interface TriggerConfig {
  triggerType:
    | "price_change"
    | "time_based"
    | "balance_change"
    | "webhook"
    | "api_response"
    | "wallet_activity"
    | "gas_price"
    | "nft_event"
    | "defi_event"
    | "news_alert";
  asset?: string;
  interval?: string;
  threshold?: number;
  webhookUrl?: string;
  endpoint?: string;
  walletAddress?: string;
  eventType?: string;
  keywords?: string;
}

export interface ConditionConfig {
  conditionType:
    | "price_comparison"
    | "balance_threshold"
    | "market_conditions"
    | "time_window"
    | "volume_check"
    | "rsi_indicator"
    | "moving_average"
    | "whale_activity"
    | "liquidity_check"
    | "portfolio_allocation";
  operator?: ">" | "<" | ">=" | "<=" | "==" | "!=" | "change_percent" | "between";
  value?: number;
  secondValue?: number;
  asset?: string;
  period?: string;
  timeStart?: string;
  timeEnd?: string;
}

export interface ActionConfig {
  actionType:
    | "send_alert"
    | "transfer_funds"
    | "execute_trade"
    | "log_event"
    | "send_email"
    | "call_webhook"
    | "swap_tokens"
    | "stake_tokens"
    | "unstake_tokens"
    | "rebalance_portfolio"
    | "set_limit_order"
    | "cancel_order"
    | "send_slack"
    | "send_telegram"
    | "update_spreadsheet";
  message?: string;
  amount?: number;
  targetAsset?: string;
  fromAsset?: string;
  fromAccount?: string;
  toAccount?: string;
  email?: string;
  webhookUrl?: string;
  slackChannel?: string;
  telegramChatId?: string;
  spreadsheetId?: string;
  orderType?: string;
  limitPrice?: number;
}

export type WorkflowNodeConfig = TriggerConfig | ConditionConfig | ActionConfig;

export interface WorkflowNodeData {
  label: string;
  nodeType: NodeType;
  config: WorkflowNodeConfig;
  description?: string;
}

export type WorkflowNode = Node<WorkflowNodeData>;
export type WorkflowEdge = Edge;

export interface Workflow {
  id: string;
  name: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  createdAt: Date;
  updatedAt: Date;
}

export interface NodeTemplate {
  id: string;
  label: string;
  nodeType: NodeType;
  description: string;
  defaultConfig: WorkflowNodeConfig;
  tags?: string[];
}

// TRIGGER TEMPLATES
export const triggerTemplates: NodeTemplate[] = [
  {
    id: "price_change_trigger",
    label: "Price Change",
    nodeType: "trigger",
    description: "Triggers when asset price changes",
    tags: ["crypto", "price", "market"],
    defaultConfig: {
      triggerType: "price_change",
      asset: "ETH",
      threshold: 5,
    } as TriggerConfig,
  },
  {
    id: "time_trigger",
    label: "Time Based",
    nodeType: "trigger",
    description: "Triggers at scheduled intervals",
    tags: ["schedule", "time", "cron"],
    defaultConfig: {
      triggerType: "time_based",
      interval: "daily",
    } as TriggerConfig,
  },
  {
    id: "balance_trigger",
    label: "Balance Change",
    nodeType: "trigger",
    description: "Triggers when account balance changes",
    tags: ["balance", "account", "funds"],
    defaultConfig: {
      triggerType: "balance_change",
      threshold: 100,
    } as TriggerConfig,
  },
  {
    id: "webhook_trigger",
    label: "Webhook",
    nodeType: "trigger",
    description: "Triggers on incoming webhook",
    tags: ["api", "webhook", "external"],
    defaultConfig: {
      triggerType: "webhook",
      webhookUrl: "",
    } as TriggerConfig,
  },
  {
    id: "api_response_trigger",
    label: "API Response",
    nodeType: "trigger",
    description: "Triggers on API response condition",
    tags: ["api", "http", "external"],
    defaultConfig: {
      triggerType: "api_response",
      endpoint: "",
    } as TriggerConfig,
  },
  {
    id: "wallet_activity_trigger",
    label: "Wallet Activity",
    nodeType: "trigger",
    description: "Monitors wallet for transactions",
    tags: ["wallet", "blockchain", "transactions"],
    defaultConfig: {
      triggerType: "wallet_activity",
      walletAddress: "",
    } as TriggerConfig,
  },
  {
    id: "gas_price_trigger",
    label: "Gas Price",
    nodeType: "trigger",
    description: "Triggers when gas price hits threshold",
    tags: ["gas", "ethereum", "fees"],
    defaultConfig: {
      triggerType: "gas_price",
      threshold: 30,
    } as TriggerConfig,
  },
  {
    id: "nft_event_trigger",
    label: "NFT Event",
    nodeType: "trigger",
    description: "Triggers on NFT sales or mints",
    tags: ["nft", "opensea", "collectibles"],
    defaultConfig: {
      triggerType: "nft_event",
      eventType: "sale",
    } as TriggerConfig,
  },
  {
    id: "defi_event_trigger",
    label: "DeFi Event",
    nodeType: "trigger",
    description: "Triggers on DeFi protocol events",
    tags: ["defi", "yield", "lending"],
    defaultConfig: {
      triggerType: "defi_event",
      eventType: "liquidation",
    } as TriggerConfig,
  },
  {
    id: "news_alert_trigger",
    label: "News Alert",
    nodeType: "trigger",
    description: "Triggers on crypto news keywords",
    tags: ["news", "sentiment", "alerts"],
    defaultConfig: {
      triggerType: "news_alert",
      keywords: "bitcoin,regulation",
    } as TriggerConfig,
  },
];

// CONDITION TEMPLATES
export const conditionTemplates: NodeTemplate[] = [
  {
    id: "price_comparison",
    label: "Price Comparison",
    nodeType: "condition",
    description: "Compare asset prices",
    tags: ["price", "comparison", "market"],
    defaultConfig: {
      conditionType: "price_comparison",
      operator: ">",
      value: 1000,
      asset: "BTC",
    } as ConditionConfig,
  },
  {
    id: "balance_threshold",
    label: "Balance Threshold",
    nodeType: "condition",
    description: "Check if balance meets threshold",
    tags: ["balance", "funds", "threshold"],
    defaultConfig: {
      conditionType: "balance_threshold",
      operator: ">",
      value: 500,
    } as ConditionConfig,
  },
  {
    id: "market_conditions",
    label: "Market Conditions",
    nodeType: "condition",
    description: "Evaluate market conditions",
    tags: ["market", "sentiment", "trend"],
    defaultConfig: {
      conditionType: "market_conditions",
      operator: "change_percent",
      value: -5,
    } as ConditionConfig,
  },
  {
    id: "time_window",
    label: "Time Window",
    nodeType: "condition",
    description: "Check if current time is within window",
    tags: ["time", "schedule", "window"],
    defaultConfig: {
      conditionType: "time_window",
      timeStart: "09:00",
      timeEnd: "17:00",
    } as ConditionConfig,
  },
  {
    id: "volume_check",
    label: "Volume Check",
    nodeType: "condition",
    description: "Check trading volume threshold",
    tags: ["volume", "trading", "liquidity"],
    defaultConfig: {
      conditionType: "volume_check",
      operator: ">",
      value: 1000000,
      asset: "ETH",
    } as ConditionConfig,
  },
  {
    id: "rsi_indicator",
    label: "RSI Indicator",
    nodeType: "condition",
    description: "Check RSI overbought/oversold",
    tags: ["rsi", "technical", "indicator"],
    defaultConfig: {
      conditionType: "rsi_indicator",
      operator: ">",
      value: 70,
      period: "14",
    } as ConditionConfig,
  },
  {
    id: "moving_average",
    label: "Moving Average",
    nodeType: "condition",
    description: "Compare price to moving average",
    tags: ["ma", "technical", "trend"],
    defaultConfig: {
      conditionType: "moving_average",
      operator: ">",
      period: "50",
      asset: "BTC",
    } as ConditionConfig,
  },
  {
    id: "whale_activity",
    label: "Whale Activity",
    nodeType: "condition",
    description: "Detect large wallet movements",
    tags: ["whale", "large", "movement"],
    defaultConfig: {
      conditionType: "whale_activity",
      operator: ">",
      value: 1000000,
    } as ConditionConfig,
  },
  {
    id: "liquidity_check",
    label: "Liquidity Check",
    nodeType: "condition",
    description: "Check pool liquidity levels",
    tags: ["liquidity", "defi", "pool"],
    defaultConfig: {
      conditionType: "liquidity_check",
      operator: ">",
      value: 500000,
    } as ConditionConfig,
  },
  {
    id: "portfolio_allocation",
    label: "Portfolio Allocation",
    nodeType: "condition",
    description: "Check asset allocation percentage",
    tags: ["portfolio", "allocation", "rebalance"],
    defaultConfig: {
      conditionType: "portfolio_allocation",
      operator: ">",
      value: 30,
      asset: "BTC",
    } as ConditionConfig,
  },
];

// ACTION TEMPLATES
export const actionTemplates: NodeTemplate[] = [
  {
    id: "send_alert",
    label: "Send Alert",
    nodeType: "action",
    description: "Send notification alert",
    tags: ["notification", "alert", "push"],
    defaultConfig: {
      actionType: "send_alert",
      message: "Alert triggered!",
    } as ActionConfig,
  },
  {
    id: "transfer_funds",
    label: "Transfer Funds",
    nodeType: "action",
    description: "Transfer funds between accounts",
    tags: ["transfer", "funds", "move"],
    defaultConfig: {
      actionType: "transfer_funds",
      amount: 100,
      fromAccount: "checking",
      toAccount: "savings",
    } as ActionConfig,
  },
  {
    id: "execute_trade",
    label: "Execute Trade",
    nodeType: "action",
    description: "Execute a trade order",
    tags: ["trade", "buy", "sell"],
    defaultConfig: {
      actionType: "execute_trade",
      amount: 0.1,
      targetAsset: "BTC",
    } as ActionConfig,
  },
  {
    id: "log_event",
    label: "Log Event",
    nodeType: "action",
    description: "Log event for tracking",
    tags: ["log", "track", "record"],
    defaultConfig: {
      actionType: "log_event",
      message: "Workflow executed",
    } as ActionConfig,
  },
  {
    id: "send_email",
    label: "Send Email",
    nodeType: "action",
    description: "Send email notification",
    tags: ["email", "notification", "send"],
    defaultConfig: {
      actionType: "send_email",
      email: "",
      message: "Workflow notification",
    } as ActionConfig,
  },
  {
    id: "call_webhook",
    label: "Call Webhook",
    nodeType: "action",
    description: "Make HTTP request to webhook",
    tags: ["webhook", "api", "http"],
    defaultConfig: {
      actionType: "call_webhook",
      webhookUrl: "",
    } as ActionConfig,
  },
  {
    id: "swap_tokens",
    label: "Swap Tokens",
    nodeType: "action",
    description: "Swap one token for another",
    tags: ["swap", "exchange", "defi"],
    defaultConfig: {
      actionType: "swap_tokens",
      fromAsset: "ETH",
      targetAsset: "USDC",
      amount: 0.1,
    } as ActionConfig,
  },
  {
    id: "stake_tokens",
    label: "Stake Tokens",
    nodeType: "action",
    description: "Stake tokens for rewards",
    tags: ["stake", "yield", "rewards"],
    defaultConfig: {
      actionType: "stake_tokens",
      targetAsset: "ETH",
      amount: 1,
    } as ActionConfig,
  },
  {
    id: "unstake_tokens",
    label: "Unstake Tokens",
    nodeType: "action",
    description: "Unstake tokens from protocol",
    tags: ["unstake", "withdraw", "exit"],
    defaultConfig: {
      actionType: "unstake_tokens",
      targetAsset: "ETH",
      amount: 1,
    } as ActionConfig,
  },
  {
    id: "rebalance_portfolio",
    label: "Rebalance Portfolio",
    nodeType: "action",
    description: "Rebalance portfolio allocation",
    tags: ["rebalance", "portfolio", "allocation"],
    defaultConfig: {
      actionType: "rebalance_portfolio",
    } as ActionConfig,
  },
  {
    id: "set_limit_order",
    label: "Set Limit Order",
    nodeType: "action",
    description: "Place a limit order",
    tags: ["limit", "order", "trade"],
    defaultConfig: {
      actionType: "set_limit_order",
      targetAsset: "BTC",
      amount: 0.1,
      limitPrice: 50000,
      orderType: "buy",
    } as ActionConfig,
  },
  {
    id: "cancel_order",
    label: "Cancel Order",
    nodeType: "action",
    description: "Cancel an existing order",
    tags: ["cancel", "order", "stop"],
    defaultConfig: {
      actionType: "cancel_order",
    } as ActionConfig,
  },
  {
    id: "send_slack",
    label: "Send to Slack",
    nodeType: "action",
    description: "Send message to Slack channel",
    tags: ["slack", "message", "notification"],
    defaultConfig: {
      actionType: "send_slack",
      slackChannel: "#alerts",
      message: "Workflow notification",
    } as ActionConfig,
  },
  {
    id: "send_telegram",
    label: "Send Telegram",
    nodeType: "action",
    description: "Send Telegram message",
    tags: ["telegram", "message", "bot"],
    defaultConfig: {
      actionType: "send_telegram",
      telegramChatId: "",
      message: "Workflow notification",
    } as ActionConfig,
  },
  {
    id: "update_spreadsheet",
    label: "Update Spreadsheet",
    nodeType: "action",
    description: "Update Google Sheet data",
    tags: ["spreadsheet", "google", "data"],
    defaultConfig: {
      actionType: "update_spreadsheet",
      spreadsheetId: "",
    } as ActionConfig,
  },
];
