/**
 * Simple test runner for WeChat plugin
 * Run with: npx ts-node src/__tests__/runner.ts
 * Or compile and run: npm run build && node dist/__tests__/runner.js
 */

import { WeChatClient } from '../client.js';
import { WeChatOAuthManager } from '../oauth.js';

console.log('🧪 Running WeChat Plugin Tests\n');

// Test configuration
const mockConfig = {
  corpId: 'test-corp-id',
  agentId: 'test-agent-id',
  corpSecret: 'test-corp-secret',
  apiDomain: 'https://qyapi.weixin.qq.com',
};

let passed = 0;
let failed = 0;

function test(name: string, fn: () => void | Promise<void>) {
  try {
    const result = fn();
    if (result instanceof Promise) {
      return result.then(() => {
        console.log(`  ✅ ${name}`);
        passed++;
      }).catch((err) => {
        console.log(`  ❌ ${name}: ${err.message}`);
        failed++;
      });
    }
    console.log(`  ✅ ${name}`);
    passed++;
  } catch (err: any) {
    console.log(`  ❌ ${name}: ${err.message}`);
    failed++;
  }
}

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(message);
  }
}

// ==================== Tests ====================

console.log('Testing WeChatClient...');

test('constructor should create client', () => {
  const client = new WeChatClient(mockConfig);
  assert(client !== undefined, 'Client should be created');
});

test('getOAuthUrl should generate correct URL', () => {
  const client = new WeChatClient(mockConfig);
  const url = client.getOAuthUrl('https://example.com/callback', 'test-state');
  
  assert(url.includes('appid=test-corp-id'), 'URL should contain corpId');
  assert(url.includes('wwopen/sso/3rd_qrconnect'), 'URL should be OAuth endpoint');
});

test('getOAuthUrl should encode parameters', () => {
  const client = new WeChatClient(mockConfig);
  const url = client.getOAuthUrl('https://example.com/callback', 'state&123');
  
  assert(url.includes('state%26123'), 'State should be encoded');
});

console.log('\nTesting WeChatOAuthManager...');

test('createSession should return valid session ID', () => {
  const manager = new WeChatOAuthManager();
  const sessionId = manager.createSession('default', mockConfig, 'test-state');
  
  assert(sessionId.startsWith('wechat_'), 'Session ID should start with wechat_');
});

test('getSessionCount should return correct count', () => {
  const manager = new WeChatOAuthManager();
  manager.createSession('account1', mockConfig, 'state1');
  manager.createSession('account2', mockConfig, 'state2');
  
  assert(manager.getSessionCount() === 2, 'Should have 2 sessions');
});

test('getAuthorizationUrl should return null for invalid session', () => {
  const manager = new WeChatOAuthManager();
  const url = manager.getAuthorizationUrl('invalid', 'https://example.com');
  
  assert(url === null, 'Should return null for invalid session');
});

test('getAuthorizationUrl should work for valid session', () => {
  const manager = new WeChatOAuthManager();
  const sessionId = manager.createSession('default', mockConfig, 'state');
  const url = manager.getAuthorizationUrl(sessionId, 'https://example.com/callback');
  
  assert(url !== null, 'Should return URL');
  assert(url!.includes('test-corp-id'), 'URL should contain corpId');
});

test('validateAuthUrl should return false for invalid session', () => {
  const manager = new WeChatOAuthManager();
  const result = manager.validateAuthUrl('invalid-session', 'https://example.com');
  
  assert(result === false, 'Should return false for invalid session');
});

test('validateAuthUrl should return true for valid session', () => {
  const manager = new WeChatOAuthManager();
  const sessionId = manager.createSession('default', mockConfig, 'state');
  const result = manager.validateAuthUrl(sessionId, 'https://example.com');
  
  assert(result === true, 'Should return true for valid session');
});

test('handleCallback should return error for invalid session', async () => {
  const manager = new WeChatOAuthManager();
  const result = await manager.handleCallback('invalid', 'code', 'state');
  
  assert(result.success === false, 'Should fail');
  assert(result.error?.includes('Session not found'), 'Should have session error');
});

test('handleCallback should return error for state mismatch', async () => {
  const manager = new WeChatOAuthManager();
  const sessionId = manager.createSession('default', mockConfig, 'expected-state');
  const result = await manager.handleCallback(sessionId, 'code', 'wrong-state');
  
  assert(result.success === false, 'Should fail');
  assert(result.error?.includes('State mismatch'), 'Should have state error');
});

// ==================== Summary ====================

setTimeout(() => {
  console.log('\n' + '='.repeat(40));
  console.log(`📊 Test Results: ${passed} passed, ${failed} failed`);
  console.log('='.repeat(40));
  
  process.exit(failed > 0 ? 1 : 0);
}, 100);
