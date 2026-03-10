/**
 * WeChat OAuth Handler
 * 微信扫码登录处理
 */

import type { WeChatConfig, WeChatUserInfo } from './types.js';
import { WeChatClient } from './client.js';

export interface OAuthSession {
  accountId: string;
  config: WeChatConfig;
  client: WeChatClient;
  state: string;
  createdAt: number;
}

export interface OAuthResult {
  success: boolean;
  user?: WeChatUserInfo;
  error?: string;
  code?: string;
  state?: string;
}

/**
 * OAuth 会话管理
 */
export class WeChatOAuthManager {
  private sessions: Map<string, OAuthSession> = new Map();
  private sessionTimeout: number = 10 * 60 * 1000; // 10 分钟超时

  /**
   * 创建 OAuth 授权会话
   */
  createSession(accountId: string, config: WeChatConfig, state: string): string {
    const client = new WeChatClient(config);
    const sessionId = `wechat_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    
    this.sessions.set(sessionId, {
      accountId,
      config,
      client,
      state,
      createdAt: Date.now(),
    });

    // 清理过期会话
    this.cleanupSessions();

    return sessionId;
  }

  /**
   * 获取授权 URL
   */
  getAuthorizationUrl(sessionId: string, redirectUri: string): string | null {
    const session = this.sessions.get(sessionId);
    if (!session) {
      return null;
    }

    return session.client.getOAuthUrl(redirectUri, session.state);
  }

  /**
   * 处理 OAuth 回调
   */
  async handleCallback(sessionId: string, code: string, state: string): Promise<OAuthResult> {
    const session = this.sessions.get(sessionId);
    
    if (!session) {
      return { success: false, error: 'Session not found or expired' };
    }

    // 验证 state
    if (session.state !== state) {
      return { success: false, error: 'State mismatch' };
    }

    // 检查会话是否过期
    if (Date.now() - session.createdAt > this.sessionTimeout) {
      this.sessions.delete(sessionId);
      return { success: false, error: 'Session expired' };
    }

    try {
      // 获取 OAuth token
      const tokenResponse = await session.client.getOAuthToken(code);
      
      if (!tokenResponse.accessToken || !tokenResponse.openId) {
        return { success: false, error: 'Failed to get access token' };
      }

      // 获取用户信息
      const userInfo = await session.client.getOAuthUserInfo(
        tokenResponse.accessToken,
        tokenResponse.openId
      );

      // 清理会话
      this.sessions.delete(sessionId);

      return {
        success: true,
        user: userInfo,
        code,
        state,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
        code,
        state,
      };
    }
  }

  /**
   * 验证授权 URL 是否有效
   */
  validateAuthUrl(sessionId: string, redirectUri: string): boolean {
    const session = this.sessions.get(sessionId);
    if (!session) {
      return false;
    }

    // 检查会话是否过期
    if (Date.now() - session.createdAt > this.sessionTimeout) {
      this.sessions.delete(sessionId);
      return false;
    }

    return true;
  }

  /**
   * 清理过期会话
   */
  private cleanupSessions(): void {
    const now = Date.now();
    for (const [id, session] of this.sessions.entries()) {
      if (now - session.createdAt > this.sessionTimeout) {
        this.sessions.delete(id);
      }
    }
  }

  /**
   * 获取会话数量
   */
  getSessionCount(): number {
    this.cleanupSessions();
    return this.sessions.size;
  }
}

// 导出单例
export const wechatOAuthManager = new WeChatOAuthManager();
