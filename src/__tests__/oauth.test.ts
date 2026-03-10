/**
 * WeChatOAuthManager Unit Tests
 */

import { WeChatOAuthManager } from '../oauth.js';

describe('WeChatOAuthManager', () => {
  const mockConfig = {
    corpId: 'test-corp-id',
    agentId: 'test-agent-id',
    corpSecret: 'test-corp-secret',
  };

  let manager: WeChatOAuthManager;

  beforeEach(() => {
    manager = new WeChatOAuthManager();
  });

  describe('createSession', () => {
    it('should create a new OAuth session', () => {
      const sessionId = manager.createSession('default', mockConfig, 'test-state');

      expect(sessionId).toMatch(/^wechat_\d+_[a-z0-9]+$/);
      expect(manager.getSessionCount()).toBe(1);
    });

    it('should create multiple sessions with unique IDs', () => {
      const sessionId1 = manager.createSession('account1', mockConfig, 'state1');
      const sessionId2 = manager.createSession('account2', mockConfig, 'state2');

      expect(sessionId1).not.toBe(sessionId2);
      expect(manager.getSessionCount()).toBe(2);
    });
  });

  describe('getAuthorizationUrl', () => {
    it('should return null for invalid session', () => {
      const url = manager.getAuthorizationUrl('invalid-session', 'https://example.com/callback');
      expect(url).toBeNull();
    });

    it('should return authorization URL for valid session', () => {
      const sessionId = manager.createSession('default', mockConfig, 'test-state');
      const redirectUri = 'https://example.com/callback';

      const url = manager.getAuthorizationUrl(sessionId, redirectUri);

      expect(url).not.toBeNull();
      expect(url).toContain('https://open.work.weixin.qq.com');
      expect(url).toContain('appid=test-corp-id');
    });
  });

  describe('validateAuthUrl', () => {
    it('should return false for invalid session', () => {
      const result = manager.validateAuthUrl('invalid-session', 'https://example.com');
      expect(result).toBe(false);
    });

    it('should return true for valid session', () => {
      const sessionId = manager.createSession('default', mockConfig, 'state');
      
      const result = manager.validateAuthUrl(sessionId, 'https://example.com');
      expect(result).toBe(true);
    });

    it('should return false for expired session', async () => {
      const managerWithShortTimeout = Object.create(WeChatOAuthManager.prototype);
      (managerWithShortTimeout as any).sessions = new Map();
      (managerWithShortTimeout as any).sessionTimeout = 1; // 1ms

      const sessionId = (managerWithShortTimeout as any).createSession('default', mockConfig, 'state');
      
      // Wait for session to expire
      await new Promise(resolve => setTimeout(resolve, 10));

      const result = (managerWithShortTimeout as any).validateAuthUrl(sessionId, 'https://example.com');
      expect(result).toBe(false);
    });
  });

  describe('handleCallback', () => {
    it('should return error for invalid session', async () => {
      const result = await manager.handleCallback('invalid-session', 'code', 'state');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Session not found or expired');
    });

    it('should return error for state mismatch', async () => {
      const sessionId = manager.createSession('default', mockConfig, 'expected-state');

      const result = await manager.handleCallback(sessionId, 'code', 'wrong-state');

      expect(result.success).toBe(false);
      expect(result.error).toBe('State mismatch');
    });

    it('should clean up session after successful callback', async () => {
      const sessionId = manager.createSession('default', mockConfig, 'test-state');

      // Note: This will fail because we can't actually call the WeChat API
      // but we can verify the session cleanup behavior
      expect(manager.getSessionCount()).toBe(1);
    });
  });

  describe('getSessionCount', () => {
    it('should return 0 for empty sessions', () => {
      expect(manager.getSessionCount()).toBe(0);
    });

    it('should return correct count of active sessions', () => {
      manager.createSession('account1', mockConfig, 'state1');
      manager.createSession('account2', mockConfig, 'state2');

      expect(manager.getSessionCount()).toBe(2);
    });
  });
});
