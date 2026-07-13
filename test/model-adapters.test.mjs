import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { isGeminiNanoAvailable, createCloudFallbackAdapter, createAutoAdapter } from '../dist/index.js';

describe('Gemini Nano adapter', () => {
  it('reports unavailable in a non-browser environment', async () => {
    const result = await isGeminiNanoAvailable();
    assert.equal(result.available, false);
    assert.equal(result.state, 'unsupported');
  });
});

describe('Cloud fallback adapter', () => {
  it('throws a clear error when the DeepSeek API key is missing', async () => {
    const adapter = createCloudFallbackAdapter({ provider: 'deepseek' });
    await assert.rejects(
      () => adapter.complete('prompt'),
      /DeepSeek API key is required/
    );
  });

  it('throws a clear error when the z.ai API key is missing', async () => {
    const adapter = createCloudFallbackAdapter({ provider: 'zai' });
    await assert.rejects(
      () => adapter.complete('prompt'),
      /z\.ai API key is required/
    );
  });
});

describe('Auto adapter', () => {
  it('throws when no AI backend is available and no cloud config is provided', async () => {
    await assert.rejects(
      () => createAutoAdapter(),
      /No AI backend available/
    );
  });
});
