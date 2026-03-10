/**
 * WeChat message sending
 */

import type { WeChatConfig, ResolvedWeChatAccount } from './types.js';
import { WeChatClient } from './client.js';

export interface SendMessageOptions {
  cfg: {
    channels?: {
      wechat?: {
        accounts?: Record<string, { config: WeChatConfig; enabled: boolean }>;
      };
    };
  };
  accountId?: string;
  to: string;
  text: string;
}

export async function sendMessageWeChat(options: SendMessageOptions): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const { cfg, accountId, to, text } = options;
  
  // 获取账户配置
  let resolvedAccount: ResolvedWeChatAccount;
  
  if (accountId) {
    const account = cfg.channels?.wechat?.accounts?.[accountId];
    if (!account || !account.enabled) {
      return { success: false, error: `Account ${accountId} not found or disabled` };
    }
    resolvedAccount = { accountId, config: account.config };
  } else {
    // 使用默认账户
    const accounts = cfg.channels?.wechat?.accounts;
    if (!accounts) {
      return { success: false, error: 'No WeChat accounts configured' };
    }
    
    const defaultAccount = Object.entries(accounts).find(([_, acc]) => acc.enabled);
    if (!defaultAccount) {
      return { success: false, error: 'No enabled WeChat account found' };
    }
    
    resolvedAccount = { accountId: defaultAccount[0], config: defaultAccount[1].config };
  }

  const client = new WeChatClient(resolvedAccount.config);
  
  try {
    const result = await client.sendText(to, text);
    
    if (result.errCode === 0) {
      return { success: true, messageId: result.msgId };
    } else {
      return { success: false, error: result.errMsg };
    }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : String(error) };
  }
}
