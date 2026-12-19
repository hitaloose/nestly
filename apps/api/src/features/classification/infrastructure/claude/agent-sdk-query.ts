import type { SDKMessage } from '@anthropic-ai/claude-agent-sdk';
import { ClaudeQuery } from './claude-agent-transaction-classifier';

// The SDK is ESM-only; loading it on first use keeps it out of the CommonJS test runner.
export const agentSdkQuery: ClaudeQuery = (params) => streamFromSdk(params);

async function* streamFromSdk(params: Parameters<ClaudeQuery>[0]): AsyncIterable<SDKMessage> {
  const { query } = await import('@anthropic-ai/claude-agent-sdk');
  yield* query(params);
}
