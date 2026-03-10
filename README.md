# OpenClaw WeChat Plugin

微信/企业微信渠道插件 for OpenClaw

## 功能支持

- ✅ 企业微信配置支持
- ✅ 发送文本消息
- ✅ 发送 Markdown 消息
- ✅ 接收消息回调（Webhook）
- ✅ 用户信息查询
- ✅ **OAuth 扫码登录**

## 安装

```bash
cd /path/to/openclaw-wechat-plugin
npm install
npm run build
```

## 配置

在 OpenClaw 配置文件中添加：

```json
{
  "channels": {
    "wechat": {
      "accounts": {
        "default": {
          "config": {
            "corpId": "your-corp-id",
            "agentId": "your-agent-id",
            "corpSecret": "your-corp-secret",
            "apiDomain": "https://qyapi.weixin.qq.com",
            "token": "your-token",
            "encodingAESKey": "your-encoding-aes-key"
          },
          "enabled": true
        }
      }
    }
  }
}
```

## 配置说明

| 参数 | 必填 | 说明 |
|------|------|------|
| corpId | 是 | 企业 ID，在企业微信管理后台获取 |
| agentId | 是 | 应用 AgentID |
| corpSecret | 是 | 应用 Secret |
| apiDomain | 否 | API 域名，默认 `https://qyapi.weixin.qq.com` |
| token | 否 | 用于验证回调请求的 Token |
| encodingAESKey | 否 | 消息加密密钥 |

## 使用方式

### 发送消息

```typescript
import { sendMessageWeChat } from './send.js';

await sendMessageWeChat({
  cfg: openclawConfig,
  to: 'user-id',
  text: 'Hello from OpenClaw!'
});
```

### OAuth 扫码登录

企业微信 OAuth 扫码登录允许用户通过企业微信扫码进行身份验证。

#### 前置配置

1. 在企业微信管理后台创建应用
2. 设置应用的可信域名
3. 配置授权回调域名

#### 使用示例

```typescript
import { WeChatClient } from './client.js';
import { wechatOAuthManager } from './oauth.js';

// 1. 创建授权会话
const sessionId = wechatOAuthManager.createSession(
  'default',  // 账户 ID
  wechatConfig,
  'random-state' // 自定义 state
);

// 2. 获取授权 URL
const redirectUri = 'https://your-domain.com/oauth/callback';
const authUrl = wechatOAuthManager.getAuthorizationUrl(sessionId, redirectUri);

// 3. 用户扫码授权后处理回调
const result = await wechatOAuthManager.handleCallback(sessionId, code, state);
if (result.success) {
  console.log('用户:', result.user?.name);
}
```

#### OAuth 流程

```
用户 -> 扫描二维码 -> 企业微信授权 -> 回调携带 code -> 换取 token -> 获取用户信息
```

#### 直接使用 Client

```typescript
const client = new WeChatClient(config);

// 获取授权链接
const authUrl = client.getOAuthUrl('https://your-domain.com/callback', 'state');

// 处理回调
const token = await client.getOAuthToken(code);
const userInfo = await client.getOAuthUserInfo(token.accessToken!, token.openId!);
```

## 开发

```bash
# 安装依赖
npm install

# 构建
npm run build

# 监听模式
npm run dev
```

## License

MIT
