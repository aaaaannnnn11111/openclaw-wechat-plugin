/**
 * WeChat OAuth Demo
 * 微信扫码登录示例
 * 
 * 使用方法:
 * 1. 配置企业微信应用允许 OAuth 授权
 * 2. 设置可信域名
 * 3. 创建 OAuth 会话并获取授权链接
 * 4. 用户扫码授权后处理回调
 */

import { WeChatClient } from './client.js';
import { WeChatOAuthManager, wechatOAuthManager } from './oauth.js';
import type { WeChatConfig, WeChatUserInfo } from './types.js';

// 示例配置
const wechatConfig: WeChatConfig = {
  corpId: 'your-corp-id',
  agentId: 'your-agent-id',
  corpSecret: 'your-corp-secret',
  apiDomain: 'https://qyapi.weixin.qq.com',
};

/**
 * 示例 1: 创建授权链接并展示二维码
 */
async function exampleCreateAuthUrl() {
  const client = new WeChatClient(wechatConfig);
  
  // 授权回调地址（需要在企业微信后台配置可信域名）
  const redirectUri = 'https://your-domain.com/oauth/callback';
  const state = 'random-state-string';
  
  // 生成授权 URL
  const authUrl = client.getOAuthUrl(redirectUri, state);
  
  console.log('请使用企业微信扫描以下二维码登录:');
  console.log(authUrl);
  
  // 可以使用第三方库将 URL 转换为二维码
  // 例如: npm install qrcode
  // const qrcode = require('qrcode');
  // const qrCodeDataUrl = await qrcode.toDataURL(authUrl);
  
  return authUrl;
}

/**
 * 示例 2: 使用 OAuth 管理器处理完整流程
 */
async function exampleWithOAuthManager() {
  const accountId = 'default';
  const state = `state_${Date.now()}`;
  
  // 1. 创建 OAuth 会话
  const sessionId = wechatOAuthManager.createSession(
    accountId,
    wechatConfig,
    state
  );
  
  console.log('Session ID:', sessionId);
  
  // 2. 获取授权 URL
  const redirectUri = 'https://your-domain.com/oauth/callback';
  const authUrl = wechatOAuthManager.getAuthorizationUrl(sessionId, redirectUri);
  
  console.log('授权链接:', authUrl);
  
  // 3. 用户授权后，通过回调处理
  // 假设用户扫码并授权，企业微信会回调:
  // https://your-domain.com/oauth/callback?code=XXX&state=YYY
  // 
  // const result = await wechatOAuthManager.handleCallback(sessionId, code, state);
  // if (result.success) {
  //   console.log('用户信息:', result.user);
  // }
}

/**
 * 示例 3: 直接使用 client 处理回调
 */
async function exampleDirectCallback() {
  const client = new WeChatClient(wechatConfig);
  
  // 用户授权后获得的 code
  const code = 'USER_AUTHORIZED_CODE';
  
  try {
    // 1. 通过 code 获取 access_token
    const tokenResponse = await client.getOAuthToken(code);
    
    if (!tokenResponse.accessToken || !tokenResponse.openId) {
      console.error('获取 token 失败');
      return;
    }
    
    console.log('Token 有效期:', tokenResponse.expiresIn, '秒');
    
    // 2. 获取用户信息
    const userInfo = await client.getOAuthUserInfo(
      tokenResponse.accessToken,
      tokenResponse.openId
    );
    
    console.log('用户信息:', userInfo);
    
    // 可以在这里进行登录验证或创建会话
    // await handleLogin(userInfo);
    
  } catch (error) {
    console.error('OAuth 错误:', error);
  }
}

// 导出使用示例
export {
  exampleCreateAuthUrl,
  exampleWithOAuthManager,
  exampleDirectCallback,
};

// 如果直接运行此文件
// exampleCreateAuthUrl().then(console.log).catch(console.error);
