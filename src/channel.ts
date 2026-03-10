/**
 * WeChat Channel Plugin
 */

import type { ChannelMeta, ChannelPlugin, ClawdbotConfig } from "openclaw/plugin-sdk/feishu";
import type { WeChatConfig, ResolvedWeChatAccount } from "./types.js";

const meta: ChannelMeta = {
  id: "wechat",
  label: "WeChat",
  selectionLabel: "WeChat/WeCom (微信/企业微信)",
  docsPath: "/channels/wechat",
  docsLabel: "wechat",
  blurb: "微信/企业微信企业版消息通道",
  aliases: ["wecom", "wecom-chat"],
  order: 60,
};

export const wechatPlugin: ChannelPlugin<ResolvedWeChatAccount> = {
  id: "wechat",
  meta: {
    ...meta,
  },
  
  // 配对功能
  pairing: {
    idLabel: "wechatUserId",
    normalizeAllowEntry: (entry) => entry.replace(/^(wechat|user):/i, ""),
    notifyApproval: async ({ cfg, id }) => {
      // TODO: 实现配对成功通知
    },
  },

  // 探针功能
  probe: async (cfg) => {
    const accounts = cfg.channels?.wechat?.accounts;
    if (!accounts) {
      return { status: "missing_config", summary: "No WeChat accounts configured" };
    }

    const enabledAccounts = Object.entries(accounts).filter(([_, acc]) => acc.enabled);
    if (enabledAccounts.length === 0) {
      return { status: "no_enabled_accounts", summary: "No enabled WeChat accounts" };
    }

    return {
      status: "ok",
      summary: `${enabledAccounts.length} WeChat account(s) configured`,
    };
  },

  // 解析消息目标
  resolveTarget: async (cfg, target) => {
    // 解析用户 ID
    return {
      accountId: "default",
      target: target.replace(/^(wechat|user):/i, ""),
      label: target,
    };
  },

  // 消息发送
  send: async (cfg, target, message) => {
    const { sendMessageWeChat } = await import('./send.js');
    
    const result = await sendMessageWeChat({
      cfg,
      to: target.accountId,
      text: message.text || "",
    });

    return {
      success: result.success,
      messageId: result.messageId,
      error: result.error,
    };
  },

  // 列出可用的账户
  listAccounts: async (cfg) => {
    const accounts = cfg.channels?.wechat?.accounts;
    if (!accounts) {
      return [];
    }

    return Object.entries(accounts)
      .filter(([_, acc]) => acc.enabled)
      .map(([id, acc]) => ({
        id,
        label: acc.config.agentId || id,
        status: "active" as const,
      }));
  },

  // 解析消息
  parseInboundMessage: async (payload) => {
    // TODO: 解析企业微信回调消息
    return null;
  },
};

export default wechatPlugin;
