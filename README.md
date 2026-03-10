# OpenClaw WeChat Plugin

微信/企业微信渠道插件 for OpenClaw

## 功能支持

- ✅ 企业微信配置支持
- ✅ 发送文本消息
- ✅ 发送 Markdown 消息
- ✅ 接收消息回调（Webhook）
- ✅ 用户信息查询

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
