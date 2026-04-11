"use client";

import { useState, useEffect, useCallback } from "react";
import { X, Zap, GitBranch, Play, Code, Settings, AlertCircle, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useWorkflowStore } from "@/lib/workflow-store";
import type {
  TriggerConfig,
  ConditionConfig,
  ActionConfig,
  WorkflowNodeConfig,
} from "@/lib/workflow-types";
import { cn } from "@/lib/utils";

const nodeIcons = {
  trigger: Zap,
  condition: GitBranch,
  action: Play,
};

const nodeColors = {
  trigger: "text-emerald-400",
  condition: "text-amber-400",
  action: "text-blue-400",
};

export function ConfigPanel() {
  const { nodes, selectedNodeId, setSelectedNode, updateNodeData } =
    useWorkflowStore();

  const selectedNode = nodes.find((node) => node.id === selectedNodeId);
  const [activeTab, setActiveTab] = useState("form");
  const [jsonValue, setJsonValue] = useState("");
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [jsonSaved, setJsonSaved] = useState(false);

  // Sync JSON editor with selected node
  useEffect(() => {
    if (selectedNode) {
      setJsonValue(JSON.stringify(selectedNode.data, null, 2));
      setJsonError(null);
      setJsonSaved(false);
    }
  }, [selectedNode, selectedNodeId]);

  const handleJsonChange = useCallback((value: string) => {
    setJsonValue(value);
    setJsonSaved(false);
    try {
      JSON.parse(value);
      setJsonError(null);
    } catch {
      setJsonError("Invalid JSON syntax");
    }
  }, []);

  const applyJsonChanges = useCallback(() => {
    if (!selectedNodeId || jsonError) return;
    
    try {
      const parsed = JSON.parse(jsonValue);
      
      // Validate required fields
      if (!parsed.label || typeof parsed.label !== "string") {
        setJsonError("Missing or invalid 'label' field");
        return;
      }
      if (!parsed.nodeType || !["trigger", "condition", "action"].includes(parsed.nodeType)) {
        setJsonError("Invalid 'nodeType' - must be trigger, condition, or action");
        return;
      }
      if (!parsed.config || typeof parsed.config !== "object") {
        setJsonError("Missing or invalid 'config' object");
        return;
      }

      updateNodeData(selectedNodeId, {
        label: parsed.label,
        nodeType: parsed.nodeType,
        config: parsed.config,
        description: parsed.description,
      });
      
      setJsonSaved(true);
      setTimeout(() => setJsonSaved(false), 2000);
    } catch {
      setJsonError("Failed to parse JSON");
    }
  }, [selectedNodeId, jsonValue, jsonError, updateNodeData]);

  if (!selectedNode) {
    return (
      <div className="w-80 border-l border-border bg-card p-4 flex items-center justify-center">
        <p className="text-sm text-muted-foreground text-center">
          Select a node to configure
        </p>
      </div>
    );
  }

  const { nodeType, label, config } = selectedNode.data;
  const Icon = nodeIcons[nodeType];

  const updateConfig = (updates: Partial<WorkflowNodeConfig>) => {
    updateNodeData(selectedNodeId!, {
      config: { ...config, ...updates },
    });
  };

  const updateLabel = (newLabel: string) => {
    updateNodeData(selectedNodeId!, { label: newLabel });
  };

  return (
    <div className="w-80 border-l border-border bg-card flex flex-col h-full">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Icon className={cn("h-4 w-4", nodeColors[nodeType])} />
            <h2 className="text-sm font-semibold text-foreground">Configure Node</h2>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={() => setSelectedNode(null)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full">
            <TabsTrigger value="form" className="flex-1 gap-1.5">
              <Settings className="h-3.5 w-3.5" />
              Form
            </TabsTrigger>
            <TabsTrigger value="json" className="flex-1 gap-1.5">
              <Code className="h-3.5 w-3.5" />
              JSON
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === "form" ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="label" className="text-xs">
                Node Label
              </Label>
              <Input
                id="label"
                value={label}
                onChange={(e) => updateLabel(e.target.value)}
                className="h-8 text-sm"
              />
            </div>

            {/* Trigger Configuration */}
            {"triggerType" in config && (
              <TriggerConfigForm
                config={config as TriggerConfig}
                onUpdate={updateConfig}
              />
            )}

            {/* Condition Configuration */}
            {"conditionType" in config && (
              <ConditionConfigForm
                config={config as ConditionConfig}
                onUpdate={updateConfig}
              />
            )}

            {/* Action Configuration */}
            {"actionType" in config && (
              <ActionConfigForm
                config={config as ActionConfig}
                onUpdate={updateConfig}
              />
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Node Configuration</Label>
                {jsonSaved && (
                  <span className="text-xs text-emerald-400 flex items-center gap-1">
                    <Check className="h-3 w-3" />
                    Saved
                  </span>
                )}
              </div>
              <Textarea
                value={jsonValue}
                onChange={(e) => handleJsonChange(e.target.value)}
                className={cn(
                  "font-mono text-xs min-h-[400px] resize-none",
                  jsonError && "border-destructive focus-visible:ring-destructive"
                )}
                spellCheck={false}
              />
              {jsonError && (
                <div className="flex items-center gap-1.5 text-xs text-destructive">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {jsonError}
                </div>
              )}
            </div>

            <Button
              onClick={applyJsonChanges}
              disabled={!!jsonError}
              className="w-full"
              size="sm"
            >
              Apply Changes
            </Button>

            <div className="text-xs text-muted-foreground space-y-1 p-3 bg-secondary/50 rounded-lg">
              <p className="font-medium text-foreground">JSON Structure:</p>
              <ul className="list-disc list-inside space-y-0.5">
                <li><code className="text-primary">label</code>: Node display name</li>
                <li><code className="text-primary">nodeType</code>: trigger | condition | action</li>
                <li><code className="text-primary">config</code>: Type-specific settings</li>
                <li><code className="text-primary">description</code>: Optional description</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TriggerConfigForm({
  config,
  onUpdate,
}: {
  config: TriggerConfig;
  onUpdate: (updates: Partial<TriggerConfig>) => void;
}) {
  return (
    <>
      <div className="space-y-2">
        <Label className="text-xs">Trigger Type</Label>
        <Select
          value={config.triggerType}
          onValueChange={(value) =>
            onUpdate({ triggerType: value as TriggerConfig["triggerType"] })
          }
        >
          <SelectTrigger className="h-8 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="price_change">Price Change</SelectItem>
            <SelectItem value="time_based">Time Based</SelectItem>
            <SelectItem value="balance_change">Balance Change</SelectItem>
            <SelectItem value="webhook">Webhook</SelectItem>
            <SelectItem value="api_response">API Response</SelectItem>
            <SelectItem value="wallet_activity">Wallet Activity</SelectItem>
            <SelectItem value="gas_price">Gas Price</SelectItem>
            <SelectItem value="nft_event">NFT Event</SelectItem>
            <SelectItem value="defi_event">DeFi Event</SelectItem>
            <SelectItem value="news_alert">News Alert</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {config.triggerType === "price_change" && (
        <>
          <div className="space-y-2">
            <Label className="text-xs">Asset</Label>
            <Select
              value={config.asset}
              onValueChange={(value) => onUpdate({ asset: value })}
            >
              <SelectTrigger className="h-8 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BTC">Bitcoin (BTC)</SelectItem>
                <SelectItem value="ETH">Ethereum (ETH)</SelectItem>
                <SelectItem value="SOL">Solana (SOL)</SelectItem>
                <SelectItem value="USDC">USDC</SelectItem>
                <SelectItem value="AVAX">Avalanche (AVAX)</SelectItem>
                <SelectItem value="MATIC">Polygon (MATIC)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-xs">Threshold (%)</Label>
            <Input
              type="number"
              value={config.threshold}
              onChange={(e) => onUpdate({ threshold: Number(e.target.value) })}
              className="h-8 text-sm"
            />
          </div>
        </>
      )}

      {config.triggerType === "time_based" && (
        <div className="space-y-2">
          <Label className="text-xs">Interval</Label>
          <Select
            value={config.interval}
            onValueChange={(value) => onUpdate({ interval: value })}
          >
            <SelectTrigger className="h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1m">Every Minute</SelectItem>
              <SelectItem value="5m">Every 5 Minutes</SelectItem>
              <SelectItem value="15m">Every 15 Minutes</SelectItem>
              <SelectItem value="hourly">Hourly</SelectItem>
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {config.triggerType === "balance_change" && (
        <div className="space-y-2">
          <Label className="text-xs">Threshold ($)</Label>
          <Input
            type="number"
            value={config.threshold}
            onChange={(e) => onUpdate({ threshold: Number(e.target.value) })}
            className="h-8 text-sm"
          />
        </div>
      )}

      {config.triggerType === "webhook" && (
        <div className="space-y-2">
          <Label className="text-xs">Webhook URL</Label>
          <Input
            value={config.webhookUrl || ""}
            onChange={(e) => onUpdate({ webhookUrl: e.target.value })}
            className="h-8 text-sm"
            placeholder="https://..."
          />
        </div>
      )}

      {config.triggerType === "api_response" && (
        <div className="space-y-2">
          <Label className="text-xs">API Endpoint</Label>
          <Input
            value={config.endpoint || ""}
            onChange={(e) => onUpdate({ endpoint: e.target.value })}
            className="h-8 text-sm"
            placeholder="https://api.example.com/..."
          />
        </div>
      )}

      {config.triggerType === "wallet_activity" && (
        <div className="space-y-2">
          <Label className="text-xs">Wallet Address</Label>
          <Input
            value={config.walletAddress || ""}
            onChange={(e) => onUpdate({ walletAddress: e.target.value })}
            className="h-8 text-sm font-mono"
            placeholder="0x..."
          />
        </div>
      )}

      {config.triggerType === "gas_price" && (
        <div className="space-y-2">
          <Label className="text-xs">Gas Price Threshold (Gwei)</Label>
          <Input
            type="number"
            value={config.threshold}
            onChange={(e) => onUpdate({ threshold: Number(e.target.value) })}
            className="h-8 text-sm"
          />
        </div>
      )}

      {(config.triggerType === "nft_event" || config.triggerType === "defi_event") && (
        <div className="space-y-2">
          <Label className="text-xs">Event Type</Label>
          <Select
            value={config.eventType}
            onValueChange={(value) => onUpdate({ eventType: value })}
          >
            <SelectTrigger className="h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {config.triggerType === "nft_event" ? (
                <>
                  <SelectItem value="sale">Sale</SelectItem>
                  <SelectItem value="mint">Mint</SelectItem>
                  <SelectItem value="transfer">Transfer</SelectItem>
                  <SelectItem value="listing">Listing</SelectItem>
                </>
              ) : (
                <>
                  <SelectItem value="liquidation">Liquidation</SelectItem>
                  <SelectItem value="deposit">Deposit</SelectItem>
                  <SelectItem value="withdrawal">Withdrawal</SelectItem>
                  <SelectItem value="swap">Swap</SelectItem>
                </>
              )}
            </SelectContent>
          </Select>
        </div>
      )}

      {config.triggerType === "news_alert" && (
        <div className="space-y-2">
          <Label className="text-xs">Keywords (comma-separated)</Label>
          <Input
            value={config.keywords || ""}
            onChange={(e) => onUpdate({ keywords: e.target.value })}
            className="h-8 text-sm"
            placeholder="bitcoin,regulation,sec"
          />
        </div>
      )}
    </>
  );
}

function ConditionConfigForm({
  config,
  onUpdate,
}: {
  config: ConditionConfig;
  onUpdate: (updates: Partial<ConditionConfig>) => void;
}) {
  return (
    <>
      <div className="space-y-2">
        <Label className="text-xs">Condition Type</Label>
        <Select
          value={config.conditionType}
          onValueChange={(value) =>
            onUpdate({ conditionType: value as ConditionConfig["conditionType"] })
          }
        >
          <SelectTrigger className="h-8 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="price_comparison">Price Comparison</SelectItem>
            <SelectItem value="balance_threshold">Balance Threshold</SelectItem>
            <SelectItem value="market_conditions">Market Conditions</SelectItem>
            <SelectItem value="time_window">Time Window</SelectItem>
            <SelectItem value="volume_check">Volume Check</SelectItem>
            <SelectItem value="rsi_indicator">RSI Indicator</SelectItem>
            <SelectItem value="moving_average">Moving Average</SelectItem>
            <SelectItem value="whale_activity">Whale Activity</SelectItem>
            <SelectItem value="liquidity_check">Liquidity Check</SelectItem>
            <SelectItem value="portfolio_allocation">Portfolio Allocation</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {(config.conditionType === "price_comparison" ||
        config.conditionType === "volume_check" ||
        config.conditionType === "moving_average" ||
        config.conditionType === "portfolio_allocation") && (
        <div className="space-y-2">
          <Label className="text-xs">Asset</Label>
          <Select
            value={config.asset}
            onValueChange={(value) => onUpdate({ asset: value })}
          >
            <SelectTrigger className="h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="BTC">Bitcoin (BTC)</SelectItem>
              <SelectItem value="ETH">Ethereum (ETH)</SelectItem>
              <SelectItem value="SOL">Solana (SOL)</SelectItem>
              <SelectItem value="AVAX">Avalanche (AVAX)</SelectItem>
              <SelectItem value="MATIC">Polygon (MATIC)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {config.conditionType === "time_window" ? (
        <>
          <div className="space-y-2">
            <Label className="text-xs">Start Time</Label>
            <Input
              type="time"
              value={config.timeStart || "09:00"}
              onChange={(e) => onUpdate({ timeStart: e.target.value })}
              className="h-8 text-sm"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-xs">End Time</Label>
            <Input
              type="time"
              value={config.timeEnd || "17:00"}
              onChange={(e) => onUpdate({ timeEnd: e.target.value })}
              className="h-8 text-sm"
            />
          </div>
        </>
      ) : (
        <>
          <div className="space-y-2">
            <Label className="text-xs">Operator</Label>
            <Select
              value={config.operator}
              onValueChange={(value) =>
                onUpdate({ operator: value as ConditionConfig["operator"] })
              }
            >
              <SelectTrigger className="h-8 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value=">">Greater than (&gt;)</SelectItem>
                <SelectItem value="<">Less than (&lt;)</SelectItem>
                <SelectItem value=">=">Greater or equal (&gt;=)</SelectItem>
                <SelectItem value="<=">Less or equal (&lt;=)</SelectItem>
                <SelectItem value="==">Equal (==)</SelectItem>
                <SelectItem value="!=">Not equal (!=)</SelectItem>
                <SelectItem value="change_percent">% Change</SelectItem>
                <SelectItem value="between">Between</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Value</Label>
            <Input
              type="number"
              value={config.value}
              onChange={(e) => onUpdate({ value: Number(e.target.value) })}
              className="h-8 text-sm"
            />
          </div>

          {config.operator === "between" && (
            <div className="space-y-2">
              <Label className="text-xs">Second Value</Label>
              <Input
                type="number"
                value={config.secondValue}
                onChange={(e) => onUpdate({ secondValue: Number(e.target.value) })}
                className="h-8 text-sm"
              />
            </div>
          )}
        </>
      )}

      {(config.conditionType === "rsi_indicator" ||
        config.conditionType === "moving_average") && (
        <div className="space-y-2">
          <Label className="text-xs">Period</Label>
          <Select
            value={config.period}
            onValueChange={(value) => onUpdate({ period: value })}
          >
            <SelectTrigger className="h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">7 Days</SelectItem>
              <SelectItem value="14">14 Days</SelectItem>
              <SelectItem value="21">21 Days</SelectItem>
              <SelectItem value="50">50 Days</SelectItem>
              <SelectItem value="100">100 Days</SelectItem>
              <SelectItem value="200">200 Days</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}
    </>
  );
}

function ActionConfigForm({
  config,
  onUpdate,
}: {
  config: ActionConfig;
  onUpdate: (updates: Partial<ActionConfig>) => void;
}) {
  return (
    <>
      <div className="space-y-2">
        <Label className="text-xs">Action Type</Label>
        <Select
          value={config.actionType}
          onValueChange={(value) =>
            onUpdate({ actionType: value as ActionConfig["actionType"] })
          }
        >
          <SelectTrigger className="h-8 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="send_alert">Send Alert</SelectItem>
            <SelectItem value="transfer_funds">Transfer Funds</SelectItem>
            <SelectItem value="execute_trade">Execute Trade</SelectItem>
            <SelectItem value="log_event">Log Event</SelectItem>
            <SelectItem value="send_email">Send Email</SelectItem>
            <SelectItem value="call_webhook">Call Webhook</SelectItem>
            <SelectItem value="swap_tokens">Swap Tokens</SelectItem>
            <SelectItem value="stake_tokens">Stake Tokens</SelectItem>
            <SelectItem value="unstake_tokens">Unstake Tokens</SelectItem>
            <SelectItem value="rebalance_portfolio">Rebalance Portfolio</SelectItem>
            <SelectItem value="set_limit_order">Set Limit Order</SelectItem>
            <SelectItem value="cancel_order">Cancel Order</SelectItem>
            <SelectItem value="send_slack">Send to Slack</SelectItem>
            <SelectItem value="send_telegram">Send Telegram</SelectItem>
            <SelectItem value="update_spreadsheet">Update Spreadsheet</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {(config.actionType === "send_alert" ||
        config.actionType === "log_event" ||
        config.actionType === "send_slack" ||
        config.actionType === "send_telegram") && (
        <div className="space-y-2">
          <Label className="text-xs">Message</Label>
          <Input
            value={config.message}
            onChange={(e) => onUpdate({ message: e.target.value })}
            className="h-8 text-sm"
          />
        </div>
      )}

      {config.actionType === "send_email" && (
        <>
          <div className="space-y-2">
            <Label className="text-xs">Email Address</Label>
            <Input
              type="email"
              value={config.email || ""}
              onChange={(e) => onUpdate({ email: e.target.value })}
              className="h-8 text-sm"
              placeholder="user@example.com"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-xs">Message</Label>
            <Input
              value={config.message}
              onChange={(e) => onUpdate({ message: e.target.value })}
              className="h-8 text-sm"
            />
          </div>
        </>
      )}

      {(config.actionType === "call_webhook") && (
        <div className="space-y-2">
          <Label className="text-xs">Webhook URL</Label>
          <Input
            value={config.webhookUrl || ""}
            onChange={(e) => onUpdate({ webhookUrl: e.target.value })}
            className="h-8 text-sm"
            placeholder="https://..."
          />
        </div>
      )}

      {config.actionType === "send_slack" && (
        <div className="space-y-2">
          <Label className="text-xs">Slack Channel</Label>
          <Input
            value={config.slackChannel || ""}
            onChange={(e) => onUpdate({ slackChannel: e.target.value })}
            className="h-8 text-sm"
            placeholder="#general"
          />
        </div>
      )}

      {config.actionType === "send_telegram" && (
        <div className="space-y-2">
          <Label className="text-xs">Chat ID</Label>
          <Input
            value={config.telegramChatId || ""}
            onChange={(e) => onUpdate({ telegramChatId: e.target.value })}
            className="h-8 text-sm"
            placeholder="123456789"
          />
        </div>
      )}

      {config.actionType === "update_spreadsheet" && (
        <div className="space-y-2">
          <Label className="text-xs">Spreadsheet ID</Label>
          <Input
            value={config.spreadsheetId || ""}
            onChange={(e) => onUpdate({ spreadsheetId: e.target.value })}
            className="h-8 text-sm font-mono"
          />
        </div>
      )}

      {config.actionType === "transfer_funds" && (
        <>
          <div className="space-y-2">
            <Label className="text-xs">Amount ($)</Label>
            <Input
              type="number"
              value={config.amount}
              onChange={(e) => onUpdate({ amount: Number(e.target.value) })}
              className="h-8 text-sm"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-xs">From Account</Label>
            <Select
              value={config.fromAccount}
              onValueChange={(value) => onUpdate({ fromAccount: value })}
            >
              <SelectTrigger className="h-8 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="checking">Checking</SelectItem>
                <SelectItem value="savings">Savings</SelectItem>
                <SelectItem value="investment">Investment</SelectItem>
                <SelectItem value="crypto_wallet">Crypto Wallet</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-xs">To Account</Label>
            <Select
              value={config.toAccount}
              onValueChange={(value) => onUpdate({ toAccount: value })}
            >
              <SelectTrigger className="h-8 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="checking">Checking</SelectItem>
                <SelectItem value="savings">Savings</SelectItem>
                <SelectItem value="investment">Investment</SelectItem>
                <SelectItem value="crypto_wallet">Crypto Wallet</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </>
      )}

      {(config.actionType === "execute_trade" ||
        config.actionType === "stake_tokens" ||
        config.actionType === "unstake_tokens") && (
        <>
          <div className="space-y-2">
            <Label className="text-xs">Amount</Label>
            <Input
              type="number"
              step="0.01"
              value={config.amount}
              onChange={(e) => onUpdate({ amount: Number(e.target.value) })}
              className="h-8 text-sm"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-xs">Target Asset</Label>
            <Select
              value={config.targetAsset}
              onValueChange={(value) => onUpdate({ targetAsset: value })}
            >
              <SelectTrigger className="h-8 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BTC">Bitcoin (BTC)</SelectItem>
                <SelectItem value="ETH">Ethereum (ETH)</SelectItem>
                <SelectItem value="SOL">Solana (SOL)</SelectItem>
                <SelectItem value="USDC">USDC</SelectItem>
                <SelectItem value="AVAX">Avalanche (AVAX)</SelectItem>
                <SelectItem value="MATIC">Polygon (MATIC)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </>
      )}

      {config.actionType === "swap_tokens" && (
        <>
          <div className="space-y-2">
            <Label className="text-xs">From Asset</Label>
            <Select
              value={config.fromAsset}
              onValueChange={(value) => onUpdate({ fromAsset: value })}
            >
              <SelectTrigger className="h-8 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ETH">Ethereum (ETH)</SelectItem>
                <SelectItem value="BTC">Bitcoin (BTC)</SelectItem>
                <SelectItem value="SOL">Solana (SOL)</SelectItem>
                <SelectItem value="USDC">USDC</SelectItem>
                <SelectItem value="USDT">USDT</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-xs">To Asset</Label>
            <Select
              value={config.targetAsset}
              onValueChange={(value) => onUpdate({ targetAsset: value })}
            >
              <SelectTrigger className="h-8 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USDC">USDC</SelectItem>
                <SelectItem value="ETH">Ethereum (ETH)</SelectItem>
                <SelectItem value="BTC">Bitcoin (BTC)</SelectItem>
                <SelectItem value="SOL">Solana (SOL)</SelectItem>
                <SelectItem value="USDT">USDT</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-xs">Amount</Label>
            <Input
              type="number"
              step="0.01"
              value={config.amount}
              onChange={(e) => onUpdate({ amount: Number(e.target.value) })}
              className="h-8 text-sm"
            />
          </div>
        </>
      )}

      {config.actionType === "set_limit_order" && (
        <>
          <div className="space-y-2">
            <Label className="text-xs">Order Type</Label>
            <Select
              value={config.orderType}
              onValueChange={(value) => onUpdate({ orderType: value })}
            >
              <SelectTrigger className="h-8 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="buy">Buy</SelectItem>
                <SelectItem value="sell">Sell</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-xs">Target Asset</Label>
            <Select
              value={config.targetAsset}
              onValueChange={(value) => onUpdate({ targetAsset: value })}
            >
              <SelectTrigger className="h-8 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BTC">Bitcoin (BTC)</SelectItem>
                <SelectItem value="ETH">Ethereum (ETH)</SelectItem>
                <SelectItem value="SOL">Solana (SOL)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-xs">Amount</Label>
            <Input
              type="number"
              step="0.01"
              value={config.amount}
              onChange={(e) => onUpdate({ amount: Number(e.target.value) })}
              className="h-8 text-sm"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-xs">Limit Price ($)</Label>
            <Input
              type="number"
              value={config.limitPrice}
              onChange={(e) => onUpdate({ limitPrice: Number(e.target.value) })}
              className="h-8 text-sm"
            />
          </div>
        </>
      )}
    </>
  );
}
