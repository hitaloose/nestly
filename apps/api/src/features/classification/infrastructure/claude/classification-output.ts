import type { OutputFormat } from '@anthropic-ai/claude-agent-sdk';
import {
  CategoryOption,
  ClassifiableTransaction,
  ClassificationSuggestion,
} from '../../application/ports/transaction-classifier';

const MAX_ALTERNATIVES = 2;

export function buildClassificationOutputFormat(
  transactions: readonly ClassifiableTransaction[],
  categories: readonly CategoryOption[],
): OutputFormat {
  const categoryIds = categories.map((category) => category.id);
  return {
    type: 'json_schema',
    schema: {
      type: 'object',
      properties: {
        classifications: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              transactionId: { type: 'string', enum: transactions.map((each) => each.id) },
              categoryId: { type: 'string', enum: categoryIds },
              alternativeCategoryIds: {
                type: 'array',
                items: { type: 'string', enum: categoryIds },
                maxItems: MAX_ALTERNATIVES,
              },
              confidence: { type: 'number', minimum: 0, maximum: 1 },
            },
            required: ['transactionId', 'categoryId', 'alternativeCategoryIds', 'confidence'],
            additionalProperties: false,
          },
        },
      },
      required: ['classifications'],
      additionalProperties: false,
    },
  };
}

/** Reads the structured output, or null when it is not in the shape the schema asked for. */
export function parseClassificationOutput(output: unknown): ClassificationSuggestion[] | null {
  if (!isRecord(output) || !Array.isArray(output.classifications)) {
    return null;
  }
  const suggestions = output.classifications.filter(isSuggestion);
  return suggestions.length === output.classifications.length ? suggestions : null;
}

function isSuggestion(value: unknown): value is ClassificationSuggestion {
  return (
    isRecord(value) &&
    typeof value.transactionId === 'string' &&
    typeof value.categoryId === 'string' &&
    isStringArray(value.alternativeCategoryIds) &&
    typeof value.confidence === 'number'
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}
