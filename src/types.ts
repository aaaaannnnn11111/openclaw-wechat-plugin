/**
 * WeChat/WeCom plugin type definitions
 */

/** 企业微信配置 */
export interface WeChatConfig {
  corpId: string;
  agentId: string;
  corpSecret: string;
  apiDomain?: string;
  token?: string;
  encodingAESKey?: string;
  callbackMode?: boolean;
  callbackUrl?: string;
}

export interface WeChatAccount {
  id: string;
  label: string;
  config: WeChatConfig;
  enabled: boolean;
}

export interface ResolvedWeChatAccount {
  accountId: string;
  config: WeChatConfig;
}

export interface WeChatMessage {
  msgId: string;
  agentId: string;
  fromUserName: string;
  toUserName: string;
  content: string;
  msgType: 'text' | 'image' | 'voice' | 'video' | 'file' | 'location' | 'link' | 'event';
  createTime: number;
  event?: string;
}

export interface WeChatSendMessageRequest {
  toUser: string;
  msgType: 'text' | 'image' | 'voice' | 'video' | 'file' | 'textcard' | 'news' | 'markdown' | 'miniprogram_notice';
  content: string;
  agentId?: string;
  safe?: string;
  enableIDTrans?: number;
  enableDuplicateCheck?: number;
  duplicateCheckInterval?: number;
}

export interface WeChatSendMessageResponse {
  errCode: number;
  errMsg: string;
  msgId?: string;
}

export interface WeChatAccessTokenResponse {
  errCode: number;
  accessToken?: string;
  expiresIn?: number;
}

export interface WeChatUserInfo {
  userId: string;
  name: string;
  department?: number[];
  position?: string;
  mobile?: string;
  email?: string;
  avatar?: string;
  status?: number;
}

/** OAuth 令牌响应 */
export interface WeChatOAuthTokenResponse {
  errCode: number;
  accessToken?: string;
  expiresIn?: number;
  refreshToken?: string;
  openId?: string;
  scope?: string;
}
