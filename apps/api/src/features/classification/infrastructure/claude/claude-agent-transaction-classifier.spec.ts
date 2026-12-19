import type { Options, SDKMessage } from '@anthropic-ai/claude-agent-sdk';
import { Logger } from '@nestjs/common';
import apiError from './fixtures/api-error.json';
import malformedOutput from './fixtures/malformed-output.json';
import maxStructuredOutputRetries from './fixtures/max-structured-output-retries.json';
import success from './fixtures/success.json';
import {
  CategoryOption,
  ClassifiableTransaction,
} from '../../application/ports/transaction-classifier';
import {
  ClaudeAgentTransactionClassifier,
  ClaudeClassifierError,
  ClaudeQuery,
  HAIKU_MODEL,
} from './claude-agent-transaction-classifier';

const CATEGORIES: CategoryOption[] = [
  { id: 'restaurants', name: 'Restaurantes' },
  { id: 'market', name: 'Mercado' },
];

const TRANSACTIONS: ClassifiableTransaction[] = [
  {
    id: 'tx-ifood',
    displayName: 'iFood',
    description: 'IFD*IFOOD',
    amountCents: 6490,
    institution: 'Nubank',
    accountKind: 'credit_card',
  },
];

interface QueryCall {
  prompt: string;
  options: Options;
}

function replaying(recorded: unknown[]): { query: ClaudeQuery; calls: QueryCall[] } {
  const calls: QueryCall[] = [];
  const query: ClaudeQuery = (params) => {
    calls.push(params);
    return (async function* () {
      for (const message of recorded) {
        yield message as SDKMessage;
      }
    })();
  };
  return { query, calls };
}

describe('ClaudeAgentTransactionClassifier', () => {
  beforeEach(() => {
    jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('turns the structured output into suggestions', async () => {
    const { query } = replaying(success);

    const suggestions = await new ClaudeAgentTransactionClassifier(query).classify(
      TRANSACTIONS,
      CATEGORIES,
    );

    expect(suggestions).toEqual([
      {
        transactionId: 'tx-ifood',
        categoryId: 'restaurants',
        alternativeCategoryIds: ['market'],
        confidence: 0.94,
      },
      {
        transactionId: 'tx-pag',
        categoryId: 'leisure',
        alternativeCategoryIds: ['home', 'restaurants'],
        confidence: 0.41,
      },
    ]);
  });

  it('asks Haiku without tools, settings or a saved session', async () => {
    const { query, calls } = replaying(success);

    await new ClaudeAgentTransactionClassifier(query).classify(TRANSACTIONS, CATEGORIES);

    expect(calls[0]?.options).toMatchObject({
      model: HAIKU_MODEL,
      tools: [],
      settingSources: [],
      persistSession: false,
    });
    expect(calls[0]?.options.systemPrompt).toEqual(expect.any(String));
  });

  it('limits the answer to the offered categories and transactions', async () => {
    const { query, calls } = replaying(success);

    await new ClaudeAgentTransactionClassifier(query).classify(TRANSACTIONS, CATEGORIES);

    const schema = JSON.stringify(calls[0]?.options.outputFormat);
    expect(schema).toContain('"enum":["restaurants","market"]');
    expect(schema).toContain('"enum":["tx-ifood"]');
  });

  it('describes the categories and the transactions in the prompt', async () => {
    const { query, calls } = replaying(success);

    await new ClaudeAgentTransactionClassifier(query).classify(TRANSACTIONS, CATEGORIES);

    const prompt = calls[0]?.prompt ?? '';
    expect(prompt).toContain('Restaurantes');
    expect(prompt).toContain('tx-ifood');
    expect(prompt).toContain('IFD*IFOOD');
    expect(prompt).toContain('R$');
  });

  it.each([
    ['gives up on the structured output', maxStructuredOutputRetries],
    ['ends in an API error', apiError],
    ['returns output outside the expected shape', malformedOutput],
    ['ends without a result', []],
  ])('fails when Claude %s', async (_case, recorded) => {
    const { query } = replaying(recorded);

    await expect(
      new ClaudeAgentTransactionClassifier(query).classify(TRANSACTIONS, CATEGORIES),
    ).rejects.toThrow(ClaudeClassifierError);
  });
});
