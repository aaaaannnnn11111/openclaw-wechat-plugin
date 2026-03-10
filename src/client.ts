/**
 * WeCom API Client
 */

import type { WeChatConfig, WeChatAccessTokenResponse, WeChatSendMessageResponse, WeChatUserInfo, WeChatMessage } from './types.js';

export class WeChatClient {
  private config: WeChatConfig;
  private accessToken: string | null = null;
  private tokenExpiresAt: number = 0;

  constructor(config: WeChatConfig) {
    this.config = config;
  }

  private getApiDomain(): string {
    return this.config.apiDomain || 'https://qyapi.weixin.qq.com';
  }

  /**
   * 获取 Access Token
   */
  async getAccessToken(): Promise<string> {
    // 如果 token 还未过期，直接返回
    if (this.accessToken && Date.now() < this.tokenExpiresAt) {
      return this.accessToken;
    }

    const url = `${this.getApiDomain()}/cgi-bin/gettoken?corpid=${this.config.corpId}&corpsecret=${this.config.corpSecret}`;
    
    const response = await fetch(url);
    const data: WeChatAccessTokenResponse = await response.json();

    if (data.errCode !== 0) {
      throw new Error(`Failed to get access token: ${data.errCode} - ${data.errMsg}`);
    }

    this.accessToken = data.accessToken!;
    // 提前 5 分钟过期
    this.tokenExpiresAt = Date.now() + (data.expiresIn! - 300) * 1000;
    
    return this.accessToken!;
  }

  /**
   * 发送应用消息
   */
  async sendMessage(toUser: string, msgType: string, content: string): Promise<WeChatSendMessageResponse> {
    const token = await this.getAccessToken();
    
    const url = `${this.getApiDomain()}/cgi-bin/message/send?access_token=${token}&debug=1`;
    
    const body: Record<string, unknown> = {
      touser: toUser,
      msgtype: msgType,
      agentid: this.config.agentId,
    };

    if (msgType === 'text') {
      body.text = { content };
    } else if (msgType === 'markdown') {
      body.markdown = { content };
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const data: WeChatSendMessageResponse = await response.json();
    return data;
  }

  /**
   * 发送文本消息
   */
  async sendText(toUser: string, content: string): Promise<WeChatSendMessageResponse> {
    return this.sendMessage(toUser, 'text', content);
  }

  /**
   * 发送 Markdown 消息
   */
  async sendMarkdown(toUser: string, content: string): Promise<WeChatSendMessageResponse> {
    return this.sendMessage(toUser, 'markdown', content);
  }

  /**
   * 获取用户信息
   */
  async getUserInfo(userId: string): Promise<WeChatUserInfo> {
    const token = await this.getAccessToken();
    
    const url = `${this.getApiDomain()}/cgi-bin/user/get?access_token=${token}&userid=${userId}`;
    
    const response = await fetch(url);
    const data = await response.json();

    if (data.errcode !== 0) {
      throw new Error(`Failed to get user info: ${data.errmsg}`);
    }

    return {
      userId: data.userid,
      name: data.name,
      department: data.department,
      position: data.position,
      mobile: data.mobile,
      email: data.email,
      avatar: data.avatar,
      status: data.status,
    };
  }

  /**
   * 验证回调签名
   */
  verifyCallback(signature: string, timestamp: string, nonce: string, echostr?: string): boolean {
    if (!this.config.token) {
      return true; // 没有配置 token，跳过验证
    }

    // TODO: 实现实际的签名验证
    // 这里需要根据企业微信的加密算法进行验证
    return true;
  }

  /**
   * 解析回调消息
   */
  parseCallbackMessage(encryptedMsg: string): WeChatMessage | null {
    // TODO: 实现消息解密
    return null;
  }
}
