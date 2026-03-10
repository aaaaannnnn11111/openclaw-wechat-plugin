/**
 * OpenClaw WeChat Plugin
 * 
 * 微信/企业微信渠道插件
 */

import type { OpenClawPluginApi } from "openclaw/plugin-sdk/feishu";
import { emptyPluginConfigSchema } from "openclaw/plugin-sdk/feishu";
import { wechatPlugin } from "./channel.js";
import { sendMessageWeChat } from "./send.js";
import { WeChatOAuthManager, wechatOAuthManager } from "./oauth.js";

export { wechatPlugin };
export { sendMessageWeChat };
export { WeChatOAuthManager, wechatOAuthManager };

const plugin = {
  id: "wechat",
  name: "WeChat",
  description: "WeChat/WeCom channel plugin for OpenClaw",
  configSchema: emptyPluginConfigSchema(),
  register(api: OpenClawPluginApi) {
    api.registerChannel({ plugin: wechatPlugin });
    
    // 注册工具（可选）
    // api.registerTool({ ... });
  },
};

export default plugin;
