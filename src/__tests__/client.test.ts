/**
 * WeChatClient Unit Tests
 */

import { WeChatClient } from '../client.js';

// Mock fetch
const mockFetch = jest.fn();
global.fetch = mockFetch;

describe('WeChatClient', () => {
  const mockConfig = {
    corpId: 'test-corp-id',
    agentId: 'test-agent-id',
    corpSecret: 'test-corp-secret',
    apiDomain: 'https://qyapi.weixin.qq.com',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('constructor', () => {
    it('should create client with default API domain', () => {
      const client = new WeChatClient(mockConfig);
      expect(client).toBeInstanceOf(WeChatClient);
    });
  });

  describe('getAccessToken', () => {
    it('should return cached token if not expired', async () => {
      const client = new WeChatClient(mockConfig);
      
      // @ts-ignore - Access private property for.accessToken = ' testing
      clientcached-token';
      // @ts-ignore
      client.tokenExpiresAt = Date.now() + 3600000; // 1 hour later

      const token = await client.getAccessToken();
      expect(token).toBe('cached-token');
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it('should fetch new token if expired', async () => {
      const client = new WeChatClient(mockConfig);
      
      mockFetch.mockResolvedValueOnce({
        json: async () => ({
          errcode: 0,
          access_token: 'new-token',
          expires_in: 7200,
        }),
      });

      const token = await client.getAccessToken();
      expect(token).toBe('new-token');
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('should throw error on API failure', async () => {
      const client = new WeChatClient(mockConfig);
      
      mockFetch.mockResolvedValueOnce({
        json: async () => ({
          errcode: 40013,
          errmsg: 'invalid corpid',
        }),
      });

      await expect(client.getAccessToken()).rejects.toThrow('Failed to get access token');
    });
  });

  describe('getOAuthUrl', () => {
    it('should generate correct OAuth URL', () => {
      const client = new WeChatClient(mockConfig);
      const redirectUri = 'https://example.com/callback';
      const state = 'test-state';

      const url = client.getOAuthUrl(redirectUri, state);

      expect(url).toContain('https://open.work.weixin.qq.com/wwopen/sso/3rd_qrconnect');
      expect(url).toContain(`appid=${mockConfig.corpId}`);
      expect(url).toContain(encodeURIComponent(redirectUri));
      expect(url).toContain(encodeURIComponent(state));
    });

    it('should handle URL encoding properly', () => {
      const client = new WeChatClient(mockConfig);
      const redirectUri = 'https://example.com/oauth callback';

      const url = client.getOAuthUrl(redirectUri);
      
      expect(url).toContain(encodeURIComponent(redirectUri));
    });
  });

  describe('getOAuthToken', () => {
    it('should exchange code for token', async () => {
      const client = new WeChatClient(mockConfig);
      
      // Mock getAccessToken
      jest.spyOn(client as any, 'getAccessToken').mockResolvedValue('mock-token');

      mockFetch.mockResolvedValueOnce({
        json: async () => ({
          errcode: 0,
          access_token: 'oauth-token-123',
          expires_in: 7200,
          refresh_token: 'refresh-123',
          openid: 'test-openid',
          scope: 'snsapi_base',
        }),
      });

      const result = await client.getOAuthToken('test-code');
      
      expect(result.errCode).toBe(0);
      expect(result.accessToken).toBe('oauth-token-123');
      expect(result.openId).toBe('test-openid');
    });
  });

  describe('sendText', () => {
    it('should send text message successfully', async () => {
      const client = new WeChatClient(mockConfig);
      
      jest.spyOn(client as any, 'getAccessToken').mockResolvedValue('mock-token');

      mockFetch.mockResolvedValueOnce({
        json: async () => ({
          errcode: 0,
          errmsg: 'ok',
          msgid: 'msg-123',
        }),
      });

      const result = await client.sendText('user123', 'Hello World');

      expect(result.errCode).toBe(0);
      expect(result.msgId).toBe('msg-123');
    });

    it('should handle send failure', async () => {
      const client = new WeChatClient(mockConfig);
      
      jest.spyOn(client as any, 'getAccessToken').mockResolvedValue('mock-token');

      mockFetch.mockResolvedValueOnce({
        json: async () => ({
          errcode: 40003,
          errmsg: 'invalid touser',
        }),
      });

      const result = await client.sendText('invalid-user', 'Test');
      
      expect(result.errCode).toBe(40003);
    });
  });

  describe('sendMarkdown', () => {
    it('should send markdown message successfully', async () => {
      const client = new WeChatClient(mockConfig);
      
      jest.spyOn(client as any, 'getAccessToken').mockResolvedValue('mock-token');

      mockFetch.mockResolvedValueOnce({
        json: async () => ({
          errcode: 0,
          errmsg: 'ok',
        }),
      });

      const result = await client.sendMarkdown('user123', '## Title');

      expect(result.errCode).toBe(0);
    });
  });

  describe('verifyCallback', () => {
    it('should return true when no token configured', () => {
      const client = new WeChatClient(mockConfig);
      
      const result = client.verifyCallback('signature', 'timestamp', 'nonce');
      expect(result).toBe(true);
    });
  });
});
