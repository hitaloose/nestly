import type { Options, SDKMessage, SDKResultMessage } from '@anthropic-ai/claude-agent-sdk';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { tmpdir } from 'node:os';
import {
  CategoryOption,
  ClassifiableTransaction,
  ClassificationSuggestion,
  TransactionClassifier,
} from '../../application/ports/transaction-classifier';
import {
  buildClassificationOutputFormat,
  parseClassificationOutput,
} from './classification-output';
import { buildClassificationPrompt, CLASSIFICATION_SYSTEM_PROMPT } from './classification-prompt';

export const HAIKU_MODEL = 'claude-haiku-5-5';

// The structured output tool may be retried a few times when an answer misses the schema.
const MAX_TURNS = 4;

export const CLAUDE_QUERY = Symbol('ClaudeQuery');

/** The part of the Agent SDK's query() this adapter uses, injected so tests can replay streams. */
export type ClaudeQuery = (params: {
  prompt: string;
  options: Options;
}) => AsyncIterable<SDKMessage>;

export class ClaudeClassifierError extends Error {
  constructor(reason: string) {
    super(`Claude could not classify the transactions: ${reason}`);
    this.name = 'ClaudeClassifierError';
  }
}

@Injectable()
export class ClaudeAgentTransactionClassifier implements TransactionClassifier {
  private readonly logger = new Logger(ClaudeAgentTransactionClassifier.name);

  constructor(@Inject(CLAUDE_QUERY) private readonly query: ClaudeQuery) {}

  async classify(
    transactions: readonly ClassifiableTransaction[],
    categories: readonly CategoryOption[],
  ): Promise<ClassificationSuggestion[]> {
    try {
      const result = await this.askClaude(transactions, categories);
      return readSuggestions(result);
    } catch (error) {
      this.logger.warn(
        `Classification of ${transactions.length} transactions failed: ${String(error)}`,
      );
      throw error;
    }
  }

  private async askClaude(
    transactions: readonly ClassifiableTransaction[],
    categories: readonly CategoryOption[],
  ): Promise<SDKResultMessage | null> {
    const messages = this.query({
      prompt: buildClassificationPrompt(transactions, categories),
      options: buildOptions(transactions, categories),
    });
    let result: SDKResultMessage | null = null;
    for await (const message of messages) {
      if (message.type === 'result') {
        result = message;
      }
    }
    return result;
  }
}

// Isolated from the machine's Claude Code setup: no tools, no settings or CLAUDE.md, no saved session.
function buildOptions(
  transactions: readonly ClassifiableTransaction[],
  categories: readonly CategoryOption[],
): Options {
  return {
    model: HAIKU_MODEL,
    systemPrompt: CLASSIFICATION_SYSTEM_PROMPT,
    tools: [],
    settingSources: [],
    persistSession: false,
    maxTurns: MAX_TURNS,
    cwd: tmpdir(),
    outputFormat: buildClassificationOutputFormat(transactions, categories),
  };
}

function readSuggestions(result: SDKResultMessage | null): ClassificationSuggestion[] {
  if (!result) {
    throw new ClaudeClassifierError('the session ended without a result');
  }
  if (result.subtype !== 'success' || result.is_error) {
    throw new ClaudeClassifierError(`the session ended with ${result.subtype}`);
  }
  const suggestions = parseClassificationOutput(result.structured_output);
  if (!suggestions) {
    throw new ClaudeClassifierError('the structured output is not in the expected shape');
  }
  return suggestions;
}
